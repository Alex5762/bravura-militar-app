import { createClient } from "@/lib/supabase/server";
import type { LearningAction } from "./next-learning-action";
import { selectActivity, type ActivityCandidate } from "./activity-selector";
import type { SkillMastery } from "@/types/mastery";

export interface LearningCandidate extends ActivityCandidate {
  statement?: string;
  frontText?: string;
  sourceExam?: string | null;
}

export interface NextLearningActivityInput {
  userId: string;
  skillId: string;
  targetExam: string;
  action: LearningAction;
  recentActivityIds?: string[];
}

/**
 * Data-access layer for the adaptive learning loop.
 * It fetches existing content only; pedagogical decisions remain in the
 * deterministic engine and activity selector.
 */
export async function getLearningCandidates(
  userId: string,
  skillId: string,
  targetExam: string,
  recentActivityIds: string[] = []
): Promise<LearningCandidate[]> {
  const supabase = createClient();

  const [{ data: questions }, { data: flashcards }] = await Promise.all([
    supabase
      .from("questions")
      .select("id, skill_id, difficulty, target_exam, source_exam, statement")
      .eq("skill_id", skillId)
      .or(`target_exam.eq.${targetExam},target_exam.eq.GERAL`)
      .limit(30),
    supabase
      .from("flashcards")
      .select("id, skill_id, front_text")
      .eq("skill_id", skillId)
      .limit(30),
  ]);

  const candidates: LearningCandidate[] = [
    ...(questions ?? []).map((question) => ({
      id: question.id,
      skillId: question.skill_id,
      type: "question" as const,
      difficulty: question.difficulty,
      exam: question.target_exam,
      sourceExam: question.source_exam,
      statement: question.statement,
    })),
    ...(flashcards ?? []).map((card) => ({
      id: card.id,
      skillId: card.skill_id,
      type: "flashcard" as const,
      frontText: card.front_text,
    })),
  ];

  return candidates.filter((candidate) => !recentActivityIds.includes(candidate.id));
}

export async function getNextLearningActivity(
  input: NextLearningActivityInput
): Promise<LearningCandidate | null> {
  const candidates = await getLearningCandidates(
    input.userId,
    input.skillId,
    input.targetExam,
    input.recentActivityIds
  );

  return selectActivity(candidates, {
    action: input.action,
    masteryState: "developing",
    targetExam: input.targetExam,
    skillId: input.skillId,
    recentActivityIds: input.recentActivityIds,
  });
}

export async function getSkillMastery(
  userId: string,
  skillId: string
): Promise<SkillMastery | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("skill_mastery")
    .select("user_id, skill_id, state, evidence_count, recent_accuracy, last_evidence_at, updated_at")
    .eq("user_id", userId)
    .eq("skill_id", skillId)
    .maybeSingle();

  if (error) throw error;
  return data as SkillMastery | null;
}
