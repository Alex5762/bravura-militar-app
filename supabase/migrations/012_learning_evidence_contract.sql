-- BRAVURA MILITAR — MIGRATION 012
-- Ajuste do contrato de evidência para revisões SRS.
-- A migration 011 tornou learning_evidence append-only; portanto esta função
-- registra cada revisão como um novo evento, sem ON CONFLICT.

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
