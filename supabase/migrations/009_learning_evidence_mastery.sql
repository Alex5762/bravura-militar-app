-- BRAVURA MILITAR — MIGRATION 009: LEARNING EVIDENCE & MASTERY FOUNDATION
-- Fundação determinística do mapa pedagógico.
-- Não usa LLM para calcular domínio; atividades existentes alimentam o histórico.

CREATE TABLE IF NOT EXISTS public.skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
    target_exam TEXT NOT NULL CHECK (target_exam IN ('ESA', 'EsPCEx', 'EEAr', 'PM', 'CBM', 'GERAL')),
    subject TEXT NOT NULL CHECK (subject IN ('matematica', 'portugues', 'historia', 'geografia', 'ingles', 'fisica', 'quimica', 'direito', 'geral')),
    name TEXT NOT NULL,
    description TEXT,
    parent_skill_id UUID REFERENCES public.skills(id) ON DELETE SET NULL,
    exam_relevance SMALLINT NOT NULL DEFAULT 3 CHECK (exam_relevance BETWEEN 1 AND 5),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE (target_exam, subject, name)
);

ALTER TABLE public.questions
    ADD COLUMN IF NOT EXISTS skill_id UUID REFERENCES public.skills(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS public.learning_evidence (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
    activity_id UUID NOT NULL,
    activity_type TEXT NOT NULL CHECK (activity_type IN ('question', 'exam_answer', 'lesson_checkpoint', 'flashcard', 'essay', 'other')),
    result TEXT NOT NULL CHECK (result IN ('correct', 'incorrect', 'partial', 'completed', 'failed')),
    difficulty TEXT CHECK (difficulty IN ('facil', 'medio', 'dificil')),
    intervention_type TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE (user_id, skill_id, activity_type, activity_id)
);

CREATE TABLE IF NOT EXISTS public.skill_mastery (
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
    state TEXT NOT NULL DEFAULT 'not_evaluated' CHECK (state IN ('not_evaluated', 'reinforce', 'developing', 'consolidated', 'maintenance')),
    evidence_count INT NOT NULL DEFAULT 0,
    recent_accuracy NUMERIC(5,4) NOT NULL DEFAULT 0 CHECK (recent_accuracy BETWEEN 0 AND 1),
    last_evidence_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    PRIMARY KEY (user_id, skill_id)
);

CREATE INDEX IF NOT EXISTS idx_skills_course ON public.skills(course_id);
CREATE INDEX IF NOT EXISTS idx_skills_exam_subject ON public.skills(target_exam, subject);
CREATE INDEX IF NOT EXISTS idx_questions_skill ON public.questions(skill_id);
CREATE INDEX IF NOT EXISTS idx_learning_evidence_user_skill ON public.learning_evidence(user_id, skill_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_skill_mastery_user_state ON public.skill_mastery(user_id, state);

ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_mastery ENABLE ROW LEVEL SECURITY;

CREATE POLICY "skills_read_auth" ON public.skills
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "learning_evidence_read_own" ON public.learning_evidence
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "learning_evidence_insert_own" ON public.learning_evidence
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "skill_mastery_read_own" ON public.skill_mastery
    FOR SELECT USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.recalculate_skill_mastery(p_user_id UUID, p_skill_id UUID)
RETURNS VOID AS $$
DECLARE
    v_count INT;
    v_correct INT;
    v_accuracy NUMERIC(5,4);
    v_last TIMESTAMPTZ;
    v_state TEXT;
    v_previous TEXT;
BEGIN
    SELECT COUNT(*),
           COUNT(*) FILTER (WHERE result IN ('correct', 'completed')),
           MAX(created_at)
      INTO v_count, v_correct, v_last
      FROM (
          SELECT result, created_at
          FROM public.learning_evidence
          WHERE user_id = p_user_id AND skill_id = p_skill_id
          ORDER BY created_at DESC
          LIMIT 5
      ) recent;

    IF v_count = 0 THEN
        v_accuracy := 0;
        v_state := 'not_evaluated';
    ELSE
        v_accuracy := ROUND(v_correct::NUMERIC / v_count, 4);
        IF v_count < 3 THEN
            v_state := 'developing';
        ELSIF v_accuracy <= 0.40 THEN
            v_state := 'reinforce';
        ELSIF v_count >= 5 AND v_accuracy >= 0.80 THEN
            v_state := 'consolidated';
        ELSE
            v_state := 'developing';
        END IF;
    END IF;

    SELECT state INTO v_previous
    FROM public.skill_mastery
    WHERE user_id = p_user_id AND skill_id = p_skill_id;

    IF v_previous = 'consolidated' AND v_state = 'consolidated'
       AND v_last < timezone('utc'::text, now()) - INTERVAL '30 days' THEN
        v_state := 'maintenance';
    END IF;

    INSERT INTO public.skill_mastery (user_id, skill_id, state, evidence_count, recent_accuracy, last_evidence_at, updated_at)
    VALUES (p_user_id, p_skill_id, v_state, v_count, v_accuracy, v_last, timezone('utc'::text, now()))
    ON CONFLICT (user_id, skill_id) DO UPDATE SET
        state = EXCLUDED.state,
        evidence_count = EXCLUDED.evidence_count,
        recent_accuracy = EXCLUDED.recent_accuracy,
        last_evidence_at = EXCLUDED.last_evidence_at,
        updated_at = EXCLUDED.updated_at;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.record_exam_answer_learning_evidence()
RETURNS trigger AS $$
DECLARE
    v_user_id UUID;
    v_skill_id UUID;
    v_difficulty TEXT;
BEGIN
    SELECT user_id INTO v_user_id
    FROM public.exam_sessions
    WHERE id = NEW.session_id;

    SELECT skill_id, difficulty INTO v_skill_id, v_difficulty
    FROM public.questions
    WHERE id = NEW.question_id;

    IF v_user_id IS NULL OR v_skill_id IS NULL THEN
        RETURN NEW;
    END IF;

    INSERT INTO public.learning_evidence (
        user_id, skill_id, activity_id, activity_type, result, difficulty, metadata
    ) VALUES (
        v_user_id,
        v_skill_id,
        NEW.id,
        'exam_answer',
        CASE WHEN NEW.is_correct THEN 'correct' ELSE 'incorrect' END,
        v_difficulty,
        jsonb_build_object('session_id', NEW.session_id, 'question_id', NEW.question_id)
    )
    ON CONFLICT (user_id, skill_id, activity_type, activity_id) DO UPDATE SET
        result = EXCLUDED.result,
        difficulty = EXCLUDED.difficulty,
        metadata = EXCLUDED.metadata;

    PERFORM public.recalculate_skill_mastery(v_user_id, v_skill_id);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_exam_answer_learning_evidence ON public.exam_answers;
CREATE TRIGGER on_exam_answer_learning_evidence
    AFTER INSERT OR UPDATE ON public.exam_answers
    FOR EACH ROW EXECUTE FUNCTION public.record_exam_answer_learning_evidence();

-- Primeira versão: cada tópico existente vira uma habilidade de referência.
-- O refinamento em sub-habilidades deve ocorrer somente quando houver evidência pedagógica.
INSERT INTO public.skills (course_id, target_exam, subject, name, description, exam_relevance)
SELECT DISTINCT
    c.id,
    q.target_exam,
    q.subject,
    q.topic,
    'Habilidade inicial derivada do tópico da questão; refinar apenas quando houver necessidade pedagógica real.',
    3
FROM public.questions q
LEFT JOIN public.courses c ON c.target_exam = q.target_exam
WHERE q.target_exam <> 'GERAL'
ON CONFLICT (target_exam, subject, name) DO NOTHING;

UPDATE public.questions q
SET skill_id = s.id
FROM public.skills s
WHERE s.target_exam = q.target_exam
  AND s.subject = q.subject
  AND s.name = q.topic
  AND q.skill_id IS NULL;
