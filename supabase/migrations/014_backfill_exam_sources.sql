-- ==============================================================================
-- BRAVURA MILITAR — MIGRATION 014: BACKFILL EXAM SOURCES
-- Sincronização do histórico local com a migration já aplicada no Supabase live.
-- ==============================================================================

INSERT INTO public.exam_sources (target_exam, year, display_name, source)
VALUES
  ('CBM', 2023, 'CBM-RJ 2023', 'manual'),
  ('EEAr', 2024, 'EEAr 2024', 'manual'),
  ('ESA', 2021, 'ESA 2021', 'manual'),
  ('ESA', 2022, 'ESA 2022', 'manual'),
  ('ESA', 2023, 'ESA 2023', 'manual'),
  ('EsPCEx', 2022, 'EsPCEx 2022', 'manual'),
  ('EsPCEx', 2023, 'EsPCEx 2023', 'manual'),
  ('PM', 2023, 'VUNESP PM-SP 2023', 'manual')
ON CONFLICT (target_exam, year, display_name) DO NOTHING;

UPDATE public.questions q
SET source_id = es.id
FROM public.exam_sources es
WHERE q.source_id IS NULL
  AND q.source_exam = es.display_name
  AND q.target_exam = es.target_exam;
