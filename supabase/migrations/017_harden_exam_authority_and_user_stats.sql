-- ==============================================================================
-- BRAVURA MILITAR — MIGRATION 017
-- P0-03A — AUTORIDADE DE PROVA E MÉTRICAS
-- NÃO APLICAR DIRETAMENTE NO BANCO SEM APROVAÇÃO EXPLÍCITA.
--
-- Referências Técnicas:
-- - OWASP API Security Top 10 — 2023: API5 (Broken Function Level Authorization)
-- - Supabase Security Best Practices: Explicit Grants & Least Privilege
-- - Server-Side Field Authority Pattern (Métricas e Notas não adulteráveis pelo browser)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. HARDENING DE EXAM_SESSIONS
-- Clientes só podem realizar SELECT das suas próprias sessões.
-- Criação e finalização ocorrem exclusivamente via RPCs SECURITY DEFINER
-- (create_exam_session_rpc e finish_exam_session_rpc).
-- ------------------------------------------------------------------------------

-- 1.1 Fechamento de Grants em exam_sessions
REVOKE ALL ON TABLE public.exam_sessions FROM anon, authenticated;
GRANT SELECT ON TABLE public.exam_sessions TO authenticated;

-- 1.2 Policies em exam_sessions
DROP POLICY IF EXISTS "exam_sessions_user_own" ON public.exam_sessions;
DROP POLICY IF EXISTS "exam_sessions_read_own" ON public.exam_sessions;

CREATE POLICY "exam_sessions_read_own"
ON public.exam_sessions
FOR SELECT
TO authenticated
USING (
    auth.uid() = user_id
);


-- ------------------------------------------------------------------------------
-- 2. HARDENING DE EXAM_ANSWERS (FECHAMENTO TOTAL DE ACESSO DIRETO)
-- Nenhum cliente acessa public.exam_answers diretamente (sem .from("exam_answers")).
-- Leituras ocorrem via get_active_exam_questions_rpc e get_completed_exam_review_rpc.
-- Escritas e correções ocorrem exclusivamente via submit_exam_answer_rpc.
-- ------------------------------------------------------------------------------

-- 2.1 Fechamento de Grants em exam_answers
REVOKE ALL ON TABLE public.exam_answers FROM anon, authenticated;

-- 2.2 Remoção de Policies em exam_answers
DROP POLICY IF EXISTS "exam_answers_user_own" ON public.exam_answers;
DROP POLICY IF EXISTS "exam_answers_read_own" ON public.exam_answers;


-- ------------------------------------------------------------------------------
-- 3. HARDENING DE USER_STATS (LEITURA EXCLUSIVA PARA AUTHENTICATED)
-- Clientes só podem ler suas próprias métricas de estudo (auth.uid() = user_id).
-- Escritas e atualizações ocorrem exclusivamente por triggers internos
-- (handle_new_user, handle_exam_answer_trigger, handle_ai_tokens_trigger,
-- handle_essay_evaluated_trigger, handle_user_progress_update).
-- ------------------------------------------------------------------------------

-- 3.1 Fechamento de Grants em user_stats
REVOKE ALL ON TABLE public.user_stats FROM anon, authenticated;
GRANT SELECT ON TABLE public.user_stats TO authenticated;

-- 3.2 Policies em user_stats
DROP POLICY IF EXISTS "user_stats_insert_own" ON public.user_stats;
DROP POLICY IF EXISTS "user_stats_read_own" ON public.user_stats;
DROP POLICY IF EXISTS "user_stats_update_own" ON public.user_stats;

CREATE POLICY "user_stats_read_own"
ON public.user_stats
FOR SELECT
TO authenticated
USING (
    auth.uid() = user_id
);


-- ==============================================================================
-- INSTRUÇÕES DE ROLLBACK MANUAL (NÃO EXECUTAR AUTOMATICAMENTE)
-- Caso seja necessário reverter esta migration:
--
-- 1. Restaurar grants e policy de exam_sessions:
--    GRANT ALL ON TABLE public.exam_sessions TO authenticated;
--    DROP POLICY IF EXISTS "exam_sessions_read_own" ON public.exam_sessions;
--    CREATE POLICY "exam_sessions_user_own" ON public.exam_sessions
--        FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
--
-- 2. Restaurar grants e policy de exam_answers:
--    GRANT ALL ON TABLE public.exam_answers TO authenticated;
--    CREATE POLICY "exam_answers_user_own" ON public.exam_answers
--        FOR ALL USING (
--            EXISTS (
--                SELECT 1 FROM public.exam_sessions es
--                WHERE es.id = exam_answers.session_id
--                  AND es.user_id = auth.uid()
--            )
--        ) WITH CHECK (
--            EXISTS (
--                SELECT 1 FROM public.exam_sessions es
--                WHERE es.id = exam_answers.session_id
--                  AND es.user_id = auth.uid()
--            )
--        );
--
-- 3. Restaurar grants e policies de escrita de user_stats:
--    GRANT ALL ON TABLE public.user_stats TO authenticated;
--    DROP POLICY IF EXISTS "user_stats_read_own" ON public.user_stats;
--    CREATE POLICY "user_stats_read_own" ON public.user_stats FOR SELECT USING (auth.uid() = user_id);
--    CREATE POLICY "user_stats_insert_own" ON public.user_stats FOR INSERT WITH CHECK (auth.uid() = user_id);
--    CREATE POLICY "user_stats_update_own" ON public.user_stats FOR UPDATE USING (auth.uid() = user_id);
-- ==============================================================================
