-- BRAVURA MILITAR — MIGRATION 008: HARDENING BLOCO 4
-- Corrige estados de redação e impede avaliação oficial baseada em falha/fallback.

ALTER TABLE public.essays
  DROP CONSTRAINT IF EXISTS essays_status_check;

ALTER TABLE public.essays
  ADD CONSTRAINT essays_status_check
  CHECK (status IN ('draft', 'pending', 'evaluating', 'evaluated', 'error', 'rejected'));

-- Uma redação em avaliação não deve ser considerada avaliação oficial.
-- A aplicação deve controlar as transições no servidor.
CREATE INDEX IF NOT EXISTS idx_essays_user_created
  ON public.essays(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_essays_status
  ON public.essays(status);
