export type MasteryState =
  | 'not_evaluated'
  | 'reinforce'
  | 'developing'
  | 'consolidated'
  | 'maintenance';

export type LearningEvidenceResult =
  | 'correct'
  | 'incorrect'
  | 'partial'
  | 'completed'
  | 'failed';

export type LearningActivityType =
  | 'question'
  | 'exam_answer'
  | 'lesson_checkpoint'
  | 'flashcard'
  | 'essay'
  | 'other';

export interface Skill {
  id: string;
  course_id: string | null;
  target_exam: string;
  subject: string;
  name: string;
  description: string | null;
  parent_skill_id: string | null;
  exam_relevance: number;
  created_at: string;
}

export interface LearningEvidence {
  id: string;
  user_id: string;
  skill_id: string;
  activity_id: string;
  activity_type: LearningActivityType;
  result: LearningEvidenceResult;
  difficulty: 'facil' | 'medio' | 'dificil' | null;
  intervention_type: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface SkillMastery {
  user_id: string;
  skill_id: string;
  state: MasteryState;
  evidence_count: number;
  recent_accuracy: number;
  last_evidence_at: string | null;
  updated_at: string;
}
