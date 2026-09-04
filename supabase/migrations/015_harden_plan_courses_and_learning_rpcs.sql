-- ==============================================================================
-- BRAVURA MILITAR — MIGRATION 015: HARDENING P0 SEGURANÇA SUPABASE 01 (REVISÃO 01A)
-- Hardening da tabela plan_courses, separação de policies de lessons e proteção de RPCs.
-- NÃO APLICAR DIRETAMENTE NO BANCO SEM APROVAÇÃO EXPLÍCITA.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. SEPARAÇÃO DAS POLICIES DE public.lessons
-- Desacopla o free preview de qualquer dependência com plan_courses / subscriptions
-- ------------------------------------------------------------------------------

-- Remove a policy legada que combinava free preview e planos pagos
DROP POLICY IF EXISTS "lessons_by_plan" ON public.lessons;

-- Policy 1: Free Preview para visitantes anônimos e alunos autenticados
-- Independente de planos, assinaturas ou auth.uid()
DROP POLICY IF EXISTS "lessons_free_preview" ON public.lessons;
CREATE POLICY "lessons_free_preview"
ON public.lessons
FOR SELECT
TO anon, authenticated
USING (
    lessons.is_free_preview = true
    AND EXISTS (
        SELECT 1
        FROM public.modules m
        JOIN public.courses c
          ON c.id = m.course_id
        WHERE m.id = lessons.module_id
          AND c.is_published = true
    )
);

-- Policy 2: Acesso a aulas pagas exclusivo para usuários autenticados com plano ativo
DROP POLICY IF EXISTS "lessons_by_active_plan" ON public.lessons;
CREATE POLICY "lessons_by_active_plan"
ON public.lessons
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.modules m
        JOIN public.courses c
          ON c.id = m.course_id
        WHERE m.id = lessons.module_id
          AND c.is_published = true
          AND EXISTS (
              SELECT 1
              FROM public.plan_courses pc
              JOIN public.subscriptions s
                ON s.plan_id = pc.plan_id
              WHERE pc.course_id = c.id
                AND s.user_id = auth.uid()
                AND s.status = 'active'
          )
    )
);


-- ------------------------------------------------------------------------------
-- 2. HARDENING DA TABELA public.plan_courses
-- ------------------------------------------------------------------------------

-- Habilita Row Level Security na tabela plan_courses
ALTER TABLE public.plan_courses ENABLE ROW LEVEL SECURITY;

-- Revoga todos os privilégios amplos de anon e authenticated
REVOKE ALL ON TABLE public.plan_courses FROM anon;
REVOKE ALL ON TABLE public.plan_courses FROM authenticated;

-- Concede estritamente SELECT para authenticated (necessário para verificação de plano/cursos)
GRANT SELECT ON TABLE public.plan_courses TO authenticated;

-- Cria policy explícita de catálogo para leitura por usuários autenticados
DROP POLICY IF EXISTS "plan_courses_read_authenticated" ON public.plan_courses;
CREATE POLICY "plan_courses_read_authenticated"
ON public.plan_courses
FOR SELECT
TO authenticated
USING (true);


-- ------------------------------------------------------------------------------
-- 3. HARDENING DA RPC public.recalculate_skill_mastery
-- Helper interno executado por funções SECURITY DEFINER ou rotinas de serviço.
-- ------------------------------------------------------------------------------

-- Revoga permissão de execução de PUBLIC, anon e authenticated
REVOKE EXECUTE ON FUNCTION public.recalculate_skill_mastery(UUID, UUID) FROM PUBLIC, anon, authenticated;

-- Concede execução apenas a service_role (além do owner postgres via SECURITY DEFINER)
GRANT EXECUTE ON FUNCTION public.recalculate_skill_mastery(UUID, UUID) TO service_role;


-- ------------------------------------------------------------------------------
-- 4. HARDENING DA RPC public.record_flashcard_learning_evidence
-- Exige correspondência estrita com auth.uid() para prevenir spoofing cross-user.
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.record_flashcard_learning_evidence(
    p_user_id UUID,
    p_card_id UUID,
    p_result TEXT
)
RETURNS VOID AS $$
DECLARE
    v_skill_id UUID;
    v_learning_result TEXT;
BEGIN
    -- Validação de isolamento do usuário: impede que um usuário envie evidência em nome de outro
    IF auth.uid() IS NULL OR auth.uid() <> p_user_id THEN
        RAISE EXCEPTION 'Acesso não autorizado'
            USING ERRCODE = '42501';
    END IF;

    SELECT skill_id INTO v_skill_id
    FROM public.flashcards
    WHERE id = p_card_id;

    IF v_skill_id IS NULL THEN
        RETURN;
    END IF;

    v_learning_result := CASE p_result
        WHEN 'easy' THEN 'completed'
        WHEN 'medium' THEN 'partial'
        WHEN 'hard' THEN 'incorrect'
        ELSE NULL
    END;

    IF v_learning_result IS NULL THEN
        RAISE EXCEPTION 'Rating de flashcard inválido: %', p_result;
    END IF;

    INSERT INTO public.learning_evidence (
        user_id,
        skill_id,
        activity_id,
        activity_type,
        result,
        metadata,
        created_at
    ) VALUES (
        p_user_id,
        v_skill_id,
        p_card_id,
        'flashcard',
        v_learning_result,
        jsonb_build_object(
            'card_id', p_card_id,
            'source', 'srs_review',
            'srs_rating', p_result
        ),
        timezone('utc'::text, now())
    );

    PERFORM public.recalculate_skill_mastery(p_user_id, v_skill_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Revoga permissão de execução de PUBLIC, anon e service_role (service_role não possui auth.uid() de usuário final)
REVOKE EXECUTE ON FUNCTION public.record_flashcard_learning_evidence(UUID, UUID, TEXT) FROM PUBLIC, anon, service_role;

-- Concede execução estritamente a authenticated
GRANT EXECUTE ON FUNCTION public.record_flashcard_learning_evidence(UUID, UUID, TEXT) TO authenticated;


-- ------------------------------------------------------------------------------
-- 5. HARDENING DA RPC public.record_question_learning_evidence
-- Mantida como infraestrutura interna do banco sem chamador direto externo.
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.record_question_learning_evidence(
    p_user_id UUID,
    p_question_id UUID,
    p_activity_id UUID,
    p_activity_type TEXT,
    p_result TEXT,
    p_time_spent_seconds INT DEFAULT 0,
    p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS VOID AS $$
DECLARE
    v_skill_id UUID;
    v_difficulty TEXT;
BEGIN
    -- Validação de isolamento do usuário: impede que um usuário envie evidência em nome de outro
    IF auth.uid() IS NULL OR auth.uid() <> p_user_id THEN
        RAISE EXCEPTION 'Acesso não autorizado'
            USING ERRCODE = '42501';
    END IF;

    SELECT skill_id, difficulty INTO v_skill_id, v_difficulty
    FROM public.questions
    WHERE id = p_question_id;

    IF v_skill_id IS NULL THEN
        RETURN;
    END IF;

    INSERT INTO public.learning_evidence (
        user_id, skill_id, activity_id, activity_type, result,
        difficulty, metadata, created_at
    ) VALUES (
        p_user_id, v_skill_id, p_activity_id, p_activity_type, p_result,
        v_difficulty,
        p_metadata || jsonb_build_object('question_id', p_question_id, 'time_spent_seconds', p_time_spent_seconds),
        timezone('utc'::text, now())
    )
    ON CONFLICT (user_id, skill_id, activity_type, activity_id) DO UPDATE SET
        result = EXCLUDED.result,
        difficulty = EXCLUDED.difficulty,
        metadata = EXCLUDED.metadata;

    PERFORM public.recalculate_skill_mastery(p_user_id, v_skill_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Revoga permissão de execução de PUBLIC, anon, authenticated e service_role (estritamente interna/fechada)
REVOKE EXECUTE ON FUNCTION public.record_question_learning_evidence(UUID, UUID, UUID, TEXT, TEXT, INT, JSONB) FROM PUBLIC, anon, authenticated, service_role;


-- ==============================================================================
-- INSTRUÇÕES DE ROLLBACK MANUAL (NÃO EXECUTAR AUTOMATICAMENTE)
-- Caso seja necessário reverter esta migration:
--
-- 1. Reverter policies de lessons:
--    DROP POLICY IF EXISTS "lessons_free_preview" ON public.lessons;
--    DROP POLICY IF EXISTS "lessons_by_active_plan" ON public.lessons;
--    CREATE POLICY "lessons_by_plan" ON public.lessons
--        FOR SELECT USING (
--            EXISTS (
--                SELECT 1 FROM modules m
--                JOIN courses c ON c.id = m.course_id
--                JOIN plan_courses pc ON pc.course_id = c.id
--                JOIN subscriptions s ON s.plan_id = pc.plan_id
--                WHERE m.id = lessons.module_id
--                  AND s.user_id = auth.uid()
--                  AND s.status = 'active'
--            )
--            OR is_free_preview = true
--        );
--
-- 2. Reverter plan_courses:
--    DROP POLICY IF EXISTS "plan_courses_read_authenticated" ON public.plan_courses;
--    ALTER TABLE public.plan_courses DISABLE ROW LEVEL SECURITY;
--    GRANT ALL ON TABLE public.plan_courses TO anon, authenticated;
--
-- 3. Reverter recalculate_skill_mastery:
--    GRANT EXECUTE ON FUNCTION public.recalculate_skill_mastery(UUID, UUID) TO PUBLIC, anon, authenticated;
--
-- 4. Reverter record_flashcard_learning_evidence (restaura versão da migration 012):
--    CREATE OR REPLACE FUNCTION public.record_flashcard_learning_evidence(p_user_id UUID, p_card_id UUID, p_result TEXT)
--    RETURNS VOID AS $$
--    ... (conteúdo da migration 012 sem verificação de auth.uid()) ...
--    $$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
--    GRANT EXECUTE ON FUNCTION public.record_flashcard_learning_evidence(UUID, UUID, TEXT) TO PUBLIC, anon, authenticated;
--
-- 5. Reverter record_question_learning_evidence (restaura versão da migration 010):
--    CREATE OR REPLACE FUNCTION public.record_question_learning_evidence(...)
--    ... (conteúdo da migration 010 sem verificação de auth.uid()) ...
--    $$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
--    GRANT EXECUTE ON FUNCTION public.record_question_learning_evidence(...) TO PUBLIC, anon, authenticated;
-- ==============================================================================
