-- ==============================================================================
-- BRAVURA MILITAR — MIGRATION 004: HARDENING LESSONS ACCESS POLICY
-- Conforme especificado na validação formal de docs/VALIDACOES/BLOCO_02_VALIDACAO.md
-- ==============================================================================

-- 1. Hardening da política de leitura de lessons
-- Exige estritamente que o curso esteja publicado (c.is_published = true)
-- antes de permitir acesso via preview gratuito ou plano ativo compatível.

DROP POLICY IF EXISTS "lessons_read_published" ON public.lessons;
DROP POLICY IF EXISTS "lessons_by_plan" ON public.lessons;

CREATE POLICY "lessons_by_plan" ON public.lessons
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.modules m
            JOIN public.courses c ON c.id = m.course_id
            WHERE m.id = lessons.module_id
              AND c.is_published = true
              AND (
                  lessons.is_free_preview = true
                  OR EXISTS (
                      SELECT 1 FROM public.plan_courses pc
                      JOIN public.subscriptions s ON s.plan_id = pc.plan_id
                      WHERE pc.course_id = c.id
                        AND s.user_id = auth.uid()
                        AND s.status = 'active'
                  )
              )
        )
    );
