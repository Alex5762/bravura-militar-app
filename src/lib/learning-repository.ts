import { createClient } from "@/lib/supabase/server";
import type { LearningAction, LearningPriorityInput } from "./next-learning-action";
import { chooseNextLearningAction } from "./next-learning-action";
import { selectActivity, type ActivityCandidate } from "./activity-selector";
import type { LearningEvidence, SkillMastery } from "@/types/mastery";

export interface LearningCandidate extends ActivityCandidate {
  statement?: string;
  frontText?: string;
}

export interface NextLearningActivityInput {
  userId: string;
  skillId: string;
  targetExam: string;
  daysUntilExam: number | null;
  examRelevance: number;
  recentErrors?: number;
  prerequisiteGap: boolean;
  recentActivityIds?: string[];
}

export async function getSkillMastery(userId: string, skillId: string): Promise<SkillMastery | null> {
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

export async function getRecentLearningEvidence(
  userId: string,
  skillId: string,
  limit = 5
): Promise<LearningEvidence[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("learning_evidence")
    .select("id, user_id, skill_id, activity_id, activity_type, result, difficulty, intervention_type, metadata, created_at")
    .eq("user_id", userId)
    .eq("skill_id", skillId)
    .order("created_at", { ascending: false })
    .limit(Math.max(1, Math.min(limit, 20)));

  if (error) throw error;
  return (data ?? []) as LearningEvidence[];
}

export async function getLearningCandidates(
  skillId: string,
  targetExam: string,
  recentActivityIds: string[] = []
): Promise<LearningCandidate[]> {
  const supabase = createClient();
  const [{ data: questions, error: questionError }, { data: flashcards, error: flashcardError }] = await Promise.all([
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

  if (questionError) throw questionError;
  if (flashcardError) throw flashcardError;

  const recent = new Set(recentActivityIds);
  return [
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
  ].filter((candidate) => !recent.has(candidate.id));
}

export async function getNextLearningActivity(
  input: NextLearningActivityInput
): Promise<{ action: LearningAction; activity: LearningCandidate | null; mastery: SkillMastery | null }> {
  const [mastery, evidence] = await Promise.all([
    getSkillMastery(input.userId, input.skillId),
    getRecentLearningEvidence(input.userId, input.skillId),
  ]);

  const evidenceErrors = evidence.filter(
    (item) => item.result === "incorrect" || item.result === "failed"
  ).length;

  const priority: LearningPriorityInput = {
    state: mastery?.state ?? "not_evaluated",
    examRelevance: Math.max(1, Math.min(5, input.examRelevance)),
    daysUntilExam: input.daysUntilExam,
    recentAccuracy: mastery?.recent_accuracy ?? 0,
    recentErrors: Math.max(input.recentErrors ?? 0, evidenceErrors),
    prerequisiteGap: input.prerequisiteGap,
  };

  const action = chooseNextLearningAction(priority);
  const candidates = await getLearningCandidates(input.skillId, input.targetExam, input.recentActivityIds);
  const activity = selectActivity(candidates, {
    action,
    masteryState: priority.state,
    targetExam: input.targetExam,
    skillId: input.skillId,
    recentActivityIds: input.recentActivityIds,
  }) as LearningCandidate | null;

  return { action, activity, mastery };
}