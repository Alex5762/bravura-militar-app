-- ==============================================================================
-- BRAVURA MILITAR — MIGRATION 016
-- P0-02 — HARDENING DOS SECURITY DEFINER RESTANTES
-- NÃO APLICAR DIRETAMENTE NO BANCO SEM APROVAÇÃO EXPLÍCITA.
--
-- Referências Técnicas:
-- - OWASP API Security Top 10 — 2023: API5 (Broken Function Level Authorization)
-- - Supabase Security Best Practices: Explicit Grants & Fixed search_path
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. ACL DOS RPCs DE PROVA (CLIENT APIS LEGÍTIMAS PARA AUTHENTICATED)
-- Deny-by-default: Revoga execução pública e anônima; concede apenas a authenticated.
-- ------------------------------------------------------------------------------

-- 1.1 create_exam_session_rpc
REVOKE EXECUTE ON FUNCTION public.create_exam_session_rpc(TEXT, TEXT[], TEXT, INT, INT, TEXT, UUID[]) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.create_exam_session_rpc(TEXT, TEXT[], TEXT, INT, INT, TEXT, UUID[]) TO authenticated;

-- 1.2 finish_exam_session_rpc
REVOKE EXECUTE ON FUNCTION public.finish_exam_session_rpc(UUID, INT) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.finish_exam_session_rpc(UUID, INT) TO authenticated;

-- 1.3 get_active_exam_questions_rpc
REVOKE EXECUTE ON FUNCTION public.get_active_exam_questions_rpc(UUID) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.get_active_exam_questions_rpc(UUID) TO authenticated;

-- 1.4 get_completed_exam_review_rpc
REVOKE EXECUTE ON FUNCTION public.get_completed_exam_review_rpc(UUID) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.get_completed_exam_review_rpc(UUID) TO authenticated;

-- 1.5 submit_exam_answer_rpc
REVOKE EXECUTE ON FUNCTION public.submit_exam_answer_rpc(UUID, UUID, INT, INT) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.submit_exam_answer_rpc(UUID, UUID, INT, INT) TO authenticated;


-- ------------------------------------------------------------------------------
-- 2. HARDENING DE TRIGGER FUNCTIONS QUE JÁ POSSUEM search_path = public
-- Revoga privilégios de execução externa (triggers operam internamente como owner)
-- ------------------------------------------------------------------------------

-- 2.1 handle_ai_tokens_trigger (vinculada ao trigger on_ai_message_created)
REVOKE EXECUTE ON FUNCTION public.handle_ai_tokens_trigger() FROM PUBLIC, anon, authenticated, service_role;

-- 2.2 handle_essay_evaluated_trigger (vinculada ao trigger on_essay_evaluated)
REVOKE EXECUTE ON FUNCTION public.handle_essay_evaluated_trigger() FROM PUBLIC, anon, authenticated, service_role;

-- 2.3 record_exam_answer_learning_evidence (vinculada ao trigger on_exam_answer_learning_evidence)
REVOKE EXECUTE ON FUNCTION public.record_exam_answer_learning_evidence() FROM PUBLIC, anon, authenticated, service_role;


-- ------------------------------------------------------------------------------
-- 3. RECIAÇÃO DE TRIGGER FUNCTIONS COM search_path = pg_catalog, public, pg_temp FIXO + FECHAMENTO DE ACL
-- Preserva estritamente a lógica funcional original sem alterar triggers.
-- search_path explícito pg_catalog, public, pg_temp garante que pg_temp fique explicitamente por último,
-- mitigando riscos de hijacking/shadowing de objetos via esquemas temporários (TEMP).
-- ------------------------------------------------------------------------------

-- 3.1 handle_exam_answer_trigger (vinculada ao trigger on_exam_answer_changed)
CREATE OR REPLACE FUNCTION public.handle_exam_answer_trigger()
RETURNS trigger AS $$
DECLARE
    v_user_id UUID;
    v_subject TEXT;
BEGIN
    -- Identifica o user_id através da sessão
    SELECT user_id INTO v_user_id
    FROM public.exam_sessions
    WHERE id = NEW.session_id;

    -- Identifica a matéria da questão respondida
    SELECT subject INTO v_subject
    FROM public.questions
    WHERE id = NEW.question_id;

    IF v_user_id IS NOT NULL THEN
        IF TG_OP = 'INSERT' THEN
            -- 1. Inserção de nova resposta: incrementa questões respondidas e acertos
            INSERT INTO public.user_stats (user_id, total_questions_answered, total_correct, last_activity_at, updated_at)
            VALUES (
                v_user_id,
                1,
                CASE WHEN NEW.is_correct THEN 1 ELSE 0 END,
                timezone('utc'::text, now()),
                timezone('utc'::text, now())
            )
            ON CONFLICT (user_id) DO UPDATE SET
                total_questions_answered = user_stats.total_questions_answered + 1,
                total_correct = user_stats.total_correct + CASE WHEN NEW.is_correct THEN 1 ELSE 0 END,
                last_activity_at = timezone('utc'::text, now()),
                updated_at = timezone('utc'::text, now());

        ELSIF TG_OP = 'UPDATE' THEN
            -- 2. Atualização de resposta existente: ajusta acertos sem re-incrementar total_questions_answered
            UPDATE public.user_stats
            SET total_correct = user_stats.total_correct + (CASE WHEN NEW.is_correct THEN 1 ELSE 0 END) - (CASE WHEN OLD.is_correct THEN 1 ELSE 0 END),
                last_activity_at = timezone('utc'::text, now()),
                updated_at = timezone('utc'::text, now())
            WHERE user_id = v_user_id;
        END IF;

        -- 3. Atualiza o Caderno de Erros Inteligente
        IF NOT NEW.is_correct THEN
            -- Errou a questão: adiciona ou incrementa no Caderno de Erros
            INSERT INTO public.error_notebook (user_id, question_id, times_wrong, last_wrong_at, resolved)
            VALUES (v_user_id, NEW.question_id, 1, timezone('utc'::text, now()), false)
            ON CONFLICT (user_id, question_id) DO UPDATE SET
                times_wrong = CASE WHEN TG_OP = 'INSERT' THEN error_notebook.times_wrong + 1 ELSE error_notebook.times_wrong END,
                last_wrong_at = timezone('utc'::text, now()),
                resolved = false,
                resolved_at = NULL;
        ELSE
            -- Acertou a questão: se estava no caderno de erros, marca como resolvida/superada
            UPDATE public.error_notebook
            SET resolved = true,
                resolved_at = timezone('utc'::text, now())
            WHERE user_id = v_user_id
              AND question_id = NEW.question_id
              AND resolved = false;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp;

REVOKE EXECUTE ON FUNCTION public.handle_exam_answer_trigger() FROM PUBLIC, anon, authenticated, service_role;


-- 3.2 handle_new_user (vinculada ao trigger on_auth_user_created em auth.users)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.users (id, name, email, role, target_exam)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
        NEW.email,
        'student',
        COALESCE(NEW.raw_user_meta_data->>'target_exam', 'ESA')
    )
    ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        email = EXCLUDED.email;

    INSERT INTO public.user_stats (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated, service_role;


-- 3.3 handle_user_progress_update (vinculada ao trigger on_user_progress_changed)
CREATE OR REPLACE FUNCTION public.handle_user_progress_update()
RETURNS trigger AS $$
DECLARE
    v_duration INT := 0;
BEGIN
    -- Busca a duração da aula concluída
    SELECT COALESCE(duration_seconds, 0) INTO v_duration
    FROM public.lessons
    WHERE id = NEW.lesson_id;

    -- Atualiza user_stats com tempo de estudo e última atividade
    INSERT INTO public.user_stats (user_id, total_study_seconds, last_activity_at, updated_at)
    VALUES (
        NEW.user_id,
        CASE WHEN NEW.completed THEN v_duration ELSE 0 END,
        timezone('utc'::text, now()),
        timezone('utc'::text, now())
    )
    ON CONFLICT (user_id) DO UPDATE SET
        total_study_seconds = CASE 
            WHEN NEW.completed AND NOT COALESCE(OLD.completed, false) THEN user_stats.total_study_seconds + v_duration
            ELSE user_stats.total_study_seconds
        END,
        last_activity_at = timezone('utc'::text, now()),
        updated_at = timezone('utc'::text, now());

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp;

REVOKE EXECUTE ON FUNCTION public.handle_user_progress_update() FROM PUBLIC, anon, authenticated, service_role;


-- ==============================================================================
-- INSTRUÇÕES DE ROLLBACK MANUAL (NÃO EXECUTAR AUTOMATICAMENTE)
-- Caso seja necessário reverter esta migration:
--
-- 1. Restaurar grants das RPCs de prova:
--    GRANT EXECUTE ON FUNCTION public.create_exam_session_rpc(TEXT, TEXT[], TEXT, INT, INT, TEXT, UUID[]) TO PUBLIC, anon, authenticated, service_role;
--    GRANT EXECUTE ON FUNCTION public.finish_exam_session_rpc(UUID, INT) TO PUBLIC, anon, authenticated, service_role;
--    GRANT EXECUTE ON FUNCTION public.get_active_exam_questions_rpc(UUID) TO PUBLIC, anon, authenticated, service_role;
--    GRANT EXECUTE ON FUNCTION public.get_completed_exam_review_rpc(UUID) TO PUBLIC, anon, authenticated, service_role;
--    GRANT EXECUTE ON FUNCTION public.submit_exam_answer_rpc(UUID, UUID, INT, INT) TO PUBLIC, anon, authenticated, service_role;
--
-- 2. Restaurar grants das trigger functions existentes:
--    GRANT EXECUTE ON FUNCTION public.handle_ai_tokens_trigger() TO PUBLIC, anon, authenticated, service_role;
--    GRANT EXECUTE ON FUNCTION public.handle_essay_evaluated_trigger() TO PUBLIC, anon, authenticated, service_role;
--    GRANT EXECUTE ON FUNCTION public.record_exam_answer_learning_evidence() TO PUBLIC, anon, authenticated, service_role;
--
-- 3. Restaurar definições anteriores sem search_path e conceder permissões:
--    -- (Restaurar definições de handle_exam_answer_trigger, handle_new_user e handle_user_progress_update das migrations 005, 002 e 003)
--    GRANT EXECUTE ON FUNCTION public.handle_exam_answer_trigger() TO PUBLIC, anon, authenticated, service_role;
--    GRANT EXECUTE ON FUNCTION public.handle_new_user() TO PUBLIC, anon, authenticated, service_role;
--    GRANT EXECUTE ON FUNCTION public.handle_user_progress_update() TO PUBLIC, anon, authenticated, service_role;
-- ==============================================================================
