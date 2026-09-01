import type { MasteryState } from "@/types/mastery";

export type LearningAction =
  | "start"
  | "practice"
  | "review"
  | "reinforce"
  | "maintenance"
  | "exam_simulation";

export interface LearningPriorityInput {
  state: MasteryState;
  examRelevance: number;
  daysUntilExam: number | null;
  recentAccuracy: number;
  recentErrors: number;
  prerequisiteGap: boolean;
}

/**
 * Deterministic first-pass policy. It chooses a pedagogical direction, not a
 * specific question. Question selection remains a separate concern.
 */
export function chooseNextLearningAction(input: LearningPriorityInput): LearningAction {
  if (input.prerequisiteGap) return "reinforce";
  if (input.state === "not_evaluated") return "start";
  if (input.state === "reinforce") return "reinforce";
  if (input.state === "maintenance") return "maintenance";

  const examIsNear = input.daysUntilExam !== null && input.daysUntilExam <= 30;
  const highRelevance = input.examRelevance >= 4;

  if (input.state === "consolidated" && !examIsNear) return "review";
  if (examIsNear && highRelevance && input.recentAccuracy >= 0.6) return "exam_simulation";
  if (input.recentErrors >= 2 || input.recentAccuracy < 0.6) return "practice";

  return "review";
}
