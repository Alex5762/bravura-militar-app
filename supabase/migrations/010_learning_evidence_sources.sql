-- BRAVURA MILITAR — MIGRATION 010: UNIFY EXISTING LEARNING SOURCES
-- Conecta questões, recuperação de erros e SRS ao pipeline de evidências.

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

-- SRS: uma revisão bem-sucedida/fracassada também é evidência quando a carta
-- possui uma questão associada no metadata do progresso. Cartas sem vínculo
-- continuam funcionando normalmente no SRS.
ALTER TABLE public.flashcards
    ADD COLUMN IF NOT EXISTS skill_id UUID REFERENCES public.skills(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_flashcards_skill ON public.flashcards(skill_id);

CREATE OR REPLACE FUNCTION public.record_flashcard_learning_evidence(
    p_user_id UUID,
    p_card_id UUID,
    p_result TEXT
)
RETURNS VOID AS $$
DECLARE
    v_skill_id UUID;
BEGIN
    SELECT skill_id INTO v_skill_id FROM public.flashcards WHERE id = p_card_id;
    IF v_skill_id IS NULL THEN RETURN; END IF;

    INSERT INTO public.learning_evidence (
        user_id, skill_id, activity_id, activity_type, result, metadata
    ) VALUES (
        p_user_id,
        v_skill_id,
        p_card_id,
        'flashcard',
        p_result,
        jsonb_build_object('card_id', p_card_id)
    )
    ON CONFLICT (user_id, skill_id, activity_type, activity_id) DO UPDATE SET
        result = EXCLUDED.result,
        metadata = EXCLUDED.metadata;

    PERFORM public.recalculate_skill_mastery(p_user_id, v_skill_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Mantém a taxonomia de questões e flashcards convergente sem obrigar todas
-- as cartas existentes a possuírem uma habilidade imediatamente.
UPDATE public.flashcards f
SET skill_id = q.skill_id
FROM public.questions q
WHERE f.skill_id IS NULL
  AND q.skill_id IS NOT NULL
  AND lower(trim(f.front_text)) = lower(trim(q.statement));
