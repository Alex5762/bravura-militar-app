-- BRAVURA MILITAR — MIGRATION 012
-- Corrige a tentativa anterior sem alterar o contrato pedagógico aprovado.

-- learning_evidence representa uma evidência por atividade/aluno/habilidade.
CREATE UNIQUE INDEX IF NOT EXISTS learning_evidence_user_skill_activity_unique
    ON public.learning_evidence(user_id, skill_id, activity_type, activity_id);

DROP INDEX IF EXISTS public.idx_learning_evidence_user_skill_activity;

-- Rating do SRS é traduzido para a taxonomia pedagógica do evidence.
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
    )
    ON CONFLICT (user_id, skill_id, activity_type, activity_id)
    DO UPDATE SET
        result = EXCLUDED.result,
        metadata = EXCLUDED.metadata,
        created_at = EXCLUDED.created_at;

    PERFORM public.recalculate_skill_mastery(p_user_id, v_skill_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
