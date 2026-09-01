-- BRAVURA MILITAR — MIGRATION 011
-- Learning evidence de flashcards deve representar eventos, não o estado atual.
-- Mantém o SRS em user_flashcard_progress e deixa learning_evidence append-only.

DROP INDEX IF EXISTS public.learning_evidence_user_skill_activity_unique;

CREATE INDEX IF NOT EXISTS idx_learning_evidence_user_skill_activity
    ON public.learning_evidence(user_id, skill_id, activity_type, created_at DESC);

CREATE OR REPLACE FUNCTION public.record_flashcard_learning_evidence(
    p_user_id UUID,
    p_card_id UUID,
    p_result TEXT
)
RETURNS VOID AS $$
DECLARE
    v_skill_id UUID;
BEGIN
    SELECT skill_id INTO v_skill_id
    FROM public.flashcards
    WHERE id = p_card_id;

    IF v_skill_id IS NULL THEN
        RETURN;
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
        p_result,
        jsonb_build_object(
            'card_id', p_card_id,
            'source', 'srs_review'
        ),
        timezone('utc'::text, now())
    );

    PERFORM public.recalculate_skill_mastery(p_user_id, v_skill_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
