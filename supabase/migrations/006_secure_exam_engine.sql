-- ==============================================================================
-- BRAVURA MILITAR — MIGRATION 006: SECURE SERVER-SIDE EXAM ENGINE
-- Em conformidade estrita com docs/PLANOS/BLOCO_03_PLANO_EXECUTIVO.md
-- ==============================================================================

-- 1. Adiciona a coluna question_ids em exam_sessions para registrar a composição oficial da prova
ALTER TABLE public.exam_sessions 
ADD COLUMN IF NOT EXISTS question_ids UUID[] DEFAULT '{}'::UUID[] NOT NULL;

-- 2. RPC para criação confiável da sessão e seleção server-side de questões
CREATE OR REPLACE FUNCTION public.create_exam_session_rpc(
    p_target_exam TEXT,
    p_subjects TEXT[],
    p_difficulty TEXT,
    p_question_count INT,
    p_time_limit_seconds INT,
    p_exam_type TEXT DEFAULT 'simulado',
    p_recovery_question_ids UUID[] DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_selected_ids UUID[];
    v_session_id UUID;
    v_total_count INT;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Acesso não autorizado: usuário não autenticado.' USING ERRCODE = '42501';
    END IF;

    -- Caso seja prova de recuperação, usa os IDs específicos
    IF p_recovery_question_ids IS NOT NULL AND array_length(p_recovery_question_ids, 1) > 0 THEN
        SELECT array_agg(q.id)
        INTO v_selected_ids
        FROM public.questions q
        WHERE q.id = ANY(p_recovery_question_ids);
    ELSE
        -- Seleção aleatória server-side respeitando edital, matérias e dificuldade
        SELECT array_agg(sub.id)
        INTO v_selected_ids
        FROM (
            SELECT q.id
            FROM public.questions q
            WHERE (q.target_exam = p_target_exam OR q.target_exam = 'GERAL')
              AND (p_subjects IS NULL OR array_length(p_subjects, 1) = 0 OR q.subject = ANY(p_subjects))
            ORDER BY 
                CASE WHEN p_difficulty IS NOT NULL AND q.difficulty = p_difficulty THEN 0 ELSE 1 END,
                random()
            LIMIT GREATEST(1, LEAST(p_question_count, 50))
        ) sub;

        -- Se os filtros específicos não retornarem questões suficientes, busca pelo edital/geral
        IF v_selected_ids IS NULL OR array_length(v_selected_ids, 1) = 0 THEN
            SELECT array_agg(sub2.id)
            INTO v_selected_ids
            FROM (
                SELECT q.id
                FROM public.questions q
                WHERE q.target_exam = p_target_exam OR q.target_exam = 'GERAL'
                ORDER BY random()
                LIMIT GREATEST(1, LEAST(p_question_count, 50))
            ) sub2;
        END IF;
    END IF;

    IF v_selected_ids IS NULL OR array_length(v_selected_ids, 1) = 0 THEN
        RAISE EXCEPTION 'Nenhuma questão encontrada para a configuração solicitada.' USING ERRCODE = 'P0002';
    END IF;

    v_total_count := array_length(v_selected_ids, 1);

    -- Insere a sessão com a lista oficial de questões
    INSERT INTO public.exam_sessions (
        user_id,
        exam_type,
        target_exam,
        filters,
        total_questions,
        question_ids,
        time_limit_seconds,
        time_spent_seconds,
        correct_count,
        score_percentage,
        status,
        started_at
    ) VALUES (
        v_user_id,
        p_exam_type,
        p_target_exam,
        jsonb_build_object(
            'subjects', p_subjects,
            'difficulty', p_difficulty,
            'question_count', v_total_count,
            'is_recovery', (p_recovery_question_ids IS NOT NULL)
        ),
        v_total_count,
        v_selected_ids,
        p_time_limit_seconds,
        0,
        0,
        0,
        'in_progress',
        timezone('utc'::text, now())
    )
    RETURNING id INTO v_session_id;

    RETURN v_session_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 3. RPC para buscar questões de uma prova ativa SANITIZADAS (sem gabarito e sem explicação)
CREATE OR REPLACE FUNCTION public.get_active_exam_questions_rpc(p_session_id UUID)
RETURNS TABLE (
    id UUID,
    target_exam TEXT,
    subject TEXT,
    topic TEXT,
    difficulty TEXT,
    statement TEXT,
    options JSONB,
    source_exam TEXT,
    recommended_seconds INT,
    selected_option INT
) AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_session RECORD;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Acesso não autorizado' USING ERRCODE = '42501';
    END IF;

    -- Valida que a sessão pertence ao usuário
    SELECT * INTO v_session
    FROM public.exam_sessions
    WHERE exam_sessions.id = p_session_id AND exam_sessions.user_id = v_user_id;

    IF v_session IS NULL THEN
        RAISE EXCEPTION 'Sessão de prova não encontrada ou não pertence ao usuário' USING ERRCODE = 'P0002';
    END IF;

    RETURN QUERY
    SELECT 
        q.id,
        q.target_exam,
        q.subject,
        q.topic,
        q.difficulty,
        q.statement,
        q.options,
        q.source_exam,
        q.recommended_seconds,
        ea.selected_option
    FROM unnest(v_session.question_ids) WITH ORDINALITY AS ord(q_id, ord_idx)
    JOIN public.questions q ON q.id = ord.q_id
    LEFT JOIN public.exam_answers ea ON ea.session_id = p_session_id AND ea.question_id = q.id
    ORDER BY ord.ord_idx;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 4. RPC para envio e correção confiável de respostas (Server-side Grading)
CREATE OR REPLACE FUNCTION public.submit_exam_answer_rpc(
    p_session_id UUID,
    p_question_id UUID,
    p_selected_option INT,
    p_time_spent_seconds INT
)
RETURNS JSONB AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_session RECORD;
    v_correct_idx INT;
    v_is_correct BOOLEAN;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Acesso não autorizado' USING ERRCODE = '42501';
    END IF;

    -- Valida que a sessão pertence ao usuário e está em andamento
    SELECT * INTO v_session
    FROM public.exam_sessions
    WHERE exam_sessions.id = p_session_id AND exam_sessions.user_id = v_user_id;

    IF v_session IS NULL THEN
        RAISE EXCEPTION 'Sessão não encontrada' USING ERRCODE = 'P0002';
    END IF;

    IF v_session.status != 'in_progress' THEN
        RAISE EXCEPTION 'Sessão já finalizada ou cancelada' USING ERRCODE = '22023';
    END IF;

    -- Valida que a questão pertence à composição oficial da sessão
    IF NOT (p_question_id = ANY(v_session.question_ids)) THEN
        RAISE EXCEPTION 'Esta questão não pertence a esta sessão de simulado' USING ERRCODE = '22023';
    END IF;

    -- Obtém o gabarito oficial no banco de dados
    SELECT correct_option_index INTO v_correct_idx
    FROM public.questions
    WHERE public.questions.id = p_question_id;

    IF v_correct_idx IS NULL THEN
        RAISE EXCEPTION 'Questão não localizada no banco de dados' USING ERRCODE = 'P0002';
    END IF;

    -- Cálculo oficial de correção no lado do servidor (Impossível de adulterar pelo cliente)
    v_is_correct := (p_selected_option = v_correct_idx);

    -- Registra / atualiza a resposta oficial
    INSERT INTO public.exam_answers (
        session_id,
        question_id,
        selected_option,
        is_correct,
        time_spent_seconds,
        answered_at
    ) VALUES (
        p_session_id,
        p_question_id,
        p_selected_option,
        v_is_correct,
        p_time_spent_seconds,
        timezone('utc'::text, now())
    )
    ON CONFLICT (session_id, question_id) DO UPDATE SET
        selected_option = p_selected_option,
        is_correct = v_is_correct,
        time_spent_seconds = p_time_spent_seconds,
        answered_at = timezone('utc'::text, now());

    RETURN jsonb_build_object(
        'success', true,
        'session_id', p_session_id,
        'question_id', p_question_id
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 5. RPC para finalização e cálculo oficial de pontuação (Server-side Score Calculation)
CREATE OR REPLACE FUNCTION public.finish_exam_session_rpc(
    p_session_id UUID,
    p_time_spent_seconds INT
)
RETURNS JSONB AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_session RECORD;
    v_correct_count INT;
    v_total_questions INT;
    v_score_percentage FLOAT;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Acesso não autorizado' USING ERRCODE = '42501';
    END IF;

    -- Valida que a sessão pertence ao usuário
    SELECT * INTO v_session
    FROM public.exam_sessions
    WHERE exam_sessions.id = p_session_id AND exam_sessions.user_id = v_user_id;

    IF v_session IS NULL THEN
        RAISE EXCEPTION 'Sessão não encontrada' USING ERRCODE = 'P0002';
    END IF;

    -- Calcula contagem oficial de acertos a partir das respostas persistidas
    SELECT COUNT(*)
    INTO v_correct_count
    FROM public.exam_answers
    WHERE session_id = p_session_id AND is_correct = true;

    v_total_questions := v_session.total_questions;
    IF v_total_questions <= 0 THEN
        v_total_questions := COALESCE(array_length(v_session.question_ids, 1), 1);
    END IF;

    v_score_percentage := (v_correct_count::FLOAT / v_total_questions::FLOAT) * 100.0;

    -- Atualiza a sessão oficialmente no banco
    UPDATE public.exam_sessions
    SET correct_count = v_correct_count,
        score_percentage = ROUND(v_score_percentage::numeric, 1),
        time_spent_seconds = p_time_spent_seconds,
        status = 'completed',
        finished_at = timezone('utc'::text, now())
    WHERE id = p_session_id;

    RETURN jsonb_build_object(
        'session_id', p_session_id,
        'total_questions', v_total_questions,
        'correct_count', v_correct_count,
        'score_percentage', ROUND(v_score_percentage::numeric, 1),
        'time_spent_seconds', p_time_spent_seconds,
        'status', 'completed'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 6. RPC para buscar revisão completa com gabarito e comentários após prova concluída
CREATE OR REPLACE FUNCTION public.get_completed_exam_review_rpc(p_session_id UUID)
RETURNS TABLE (
    id UUID,
    target_exam TEXT,
    subject TEXT,
    topic TEXT,
    difficulty TEXT,
    statement TEXT,
    options JSONB,
    correct_option_index INT,
    explanation TEXT,
    source_exam TEXT,
    recommended_seconds INT,
    selected_option INT,
    is_correct BOOLEAN
) AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_session RECORD;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Acesso não autorizado' USING ERRCODE = '42501';
    END IF;

    -- Valida que a sessão pertence ao usuário e está finalizada
    SELECT * INTO v_session
    FROM public.exam_sessions
    WHERE exam_sessions.id = p_session_id AND exam_sessions.user_id = v_user_id;

    IF v_session IS NULL THEN
        RAISE EXCEPTION 'Sessão não encontrada' USING ERRCODE = 'P0002';
    END IF;

    IF v_session.status != 'completed' THEN
        RAISE EXCEPTION 'O gabarito comentado só é liberado após a finalização da prova' USING ERRCODE = '42501';
    END IF;

    RETURN QUERY
    SELECT 
        q.id,
        q.target_exam,
        q.subject,
        q.topic,
        q.difficulty,
        q.statement,
        q.options,
        q.correct_option_index,
        q.explanation,
        q.source_exam,
        q.recommended_seconds,
        ea.selected_option,
        COALESCE(ea.is_correct, false) AS is_correct
    FROM unnest(v_session.question_ids) WITH ORDINALITY AS ord(q_id, ord_idx)
    JOIN public.questions q ON q.id = ord.q_id
    LEFT JOIN public.exam_answers ea ON ea.session_id = p_session_id AND ea.question_id = q.id
    ORDER BY ord.ord_idx;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
