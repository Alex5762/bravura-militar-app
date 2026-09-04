-- ==============================================================================
-- BRAVURA MILITAR — MIGRATION 018
-- P0-03B — AUTORIDADE DE REDAÇÃO E IA
-- NÃO APLICAR DIRETAMENTE NO BANCO SEM APROVAÇÃO EXPLÍCITA.
--
-- Referências Técnicas:
-- - OWASP API Security Top 10 — 2023: API5 (Broken Function Level Authorization)
-- - Supabase Security Best Practices: Explicit Grants & Column-level Security
-- - Server-Side Field Authority Pattern (Notas de Redação e Tokens não manipuláveis pelo browser)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. HARDENING DE ESSAYS
-- Clientes só podem realizar SELECT das suas próprias redações.
-- INSERT de rascunhos é restrito a colunas de conteúdo e status='draft'.
-- UPDATE de rascunhos é restrito a content, line_count e updated_at enquanto status='draft'.
-- Mutações de avaliação (status, scores, final_score, feedback_detailed) são exclusivas
-- do backend autorizado via service_role após validação do modelo de IA.
-- ------------------------------------------------------------------------------

-- 1.1 Fechamento de Grants em essays e concessão por coluna
REVOKE ALL ON TABLE public.essays FROM anon, authenticated;
GRANT SELECT ON TABLE public.essays TO authenticated;

GRANT INSERT (
    user_id,
    theme_id,
    theme_title,
    target_exam,
    content,
    line_count
) ON TABLE public.essays TO authenticated;

GRANT UPDATE (
    content,
    line_count,
    updated_at
) ON TABLE public.essays TO authenticated;

-- 1.2 Policies em essays
DROP POLICY IF EXISTS "essays_insert_own" ON public.essays;
DROP POLICY IF EXISTS "essays_read_own" ON public.essays;
DROP POLICY IF EXISTS "essays_update_own" ON public.essays;
DROP POLICY IF EXISTS "essays_delete_own" ON public.essays;
DROP POLICY IF EXISTS "essays_insert_own_draft" ON public.essays;
DROP POLICY IF EXISTS "essays_update_own_draft" ON public.essays;

CREATE POLICY "essays_read_own"
ON public.essays
FOR SELECT
TO authenticated
USING (
    auth.uid() = user_id
);

CREATE POLICY "essays_insert_own_draft"
ON public.essays
FOR INSERT
TO authenticated
WITH CHECK (
    auth.uid() = user_id
    AND status = 'draft'
);

CREATE POLICY "essays_update_own_draft"
ON public.essays
FOR UPDATE
TO authenticated
USING (
    auth.uid() = user_id
    AND status = 'draft'
)
WITH CHECK (
    auth.uid() = user_id
    AND status = 'draft'
);


-- ------------------------------------------------------------------------------
-- 2. HARDENING DE AI_MESSAGES
-- Clientes possuem apenas permissão de SELECT das mensagens pertencentes às suas
-- próprias conversas.
-- Toda escrita (mensagens de usuário com tokens=0 e mensagens do assistente com accounting real)
-- é realizada exclusivamente pelo backend (/api/ai/chat) via service_role após validações.
-- ------------------------------------------------------------------------------

-- 2.1 Fechamento de Grants em ai_messages
REVOKE ALL ON TABLE public.ai_messages FROM anon, authenticated;
GRANT SELECT ON TABLE public.ai_messages TO authenticated;

-- 2.2 Policies em ai_messages
DROP POLICY IF EXISTS "ai_messages_insert_own" ON public.ai_messages;
DROP POLICY IF EXISTS "ai_messages_read_own" ON public.ai_messages;

CREATE POLICY "ai_messages_read_own"
ON public.ai_messages
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.ai_conversations c
        WHERE c.id = ai_messages.conversation_id
          AND c.user_id = auth.uid()
    )
);


-- ==============================================================================
-- INSTRUÇÕES DE ROLLBACK MANUAL (NÃO EXECUTAR AUTOMATICAMENTE)
-- Caso seja necessário reverter esta migration:
--
-- 1. Restaurar grants e policies amplas de essays:
--    GRANT ALL ON TABLE public.essays TO authenticated;
--    DROP POLICY IF EXISTS "essays_insert_own_draft" ON public.essays;
--    DROP POLICY IF EXISTS "essays_update_own_draft" ON public.essays;
--    DROP POLICY IF EXISTS "essays_read_own" ON public.essays;
--    CREATE POLICY "essays_read_own" ON public.essays FOR SELECT USING (auth.uid() = user_id);
--    CREATE POLICY "essays_insert_own" ON public.essays FOR INSERT WITH CHECK (auth.uid() = user_id);
--    CREATE POLICY "essays_update_own" ON public.essays FOR UPDATE USING (auth.uid() = user_id);
--    CREATE POLICY "essays_delete_own" ON public.essays FOR DELETE USING (auth.uid() = user_id);
--
-- 2. Restaurar grants e policy de escrita de ai_messages:
--    GRANT ALL ON TABLE public.ai_messages TO authenticated;
--    DROP POLICY IF EXISTS "ai_messages_read_own" ON public.ai_messages;
--    CREATE POLICY "ai_messages_read_own" ON public.ai_messages FOR SELECT USING (
--        EXISTS (
--            SELECT 1 FROM public.ai_conversations c
--            WHERE c.id = ai_messages.conversation_id AND c.user_id = auth.uid()
--        )
--    );
--    CREATE POLICY "ai_messages_insert_own" ON public.ai_messages FOR INSERT WITH CHECK (
--        EXISTS (
--            SELECT 1 FROM public.ai_conversations c
--            WHERE c.id = ai_messages.conversation_id AND c.user_id = auth.uid()
--        )
--    );
-- ==============================================================================
