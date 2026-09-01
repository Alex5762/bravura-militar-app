import type { LearningAction } from "./next-learning-action";
import type { MasteryState } from "@/types/mastery";

export interface ActivityCandidate {
  id: string;
  skillId: string;
  type: "question" | "flashcard" | "essay" | "exam";
  difficulty?: "facil" | "medio" | "dificil" | null;
  exam?: string | null;
  sourceExam?: string | null;
}

export interface ActivitySelectionContext {
  action: LearningAction;
  masteryState: MasteryState;
  targetExam: string;
  skillId: string;
  recentActivityIds?: string[];
}

/**
 * Selects an existing activity. It never generates content and never calls an
 * LLM. The caller is responsible for fetching candidates from the database.
 */
export function selectActivity(
  candidates: ActivityCandidate[],
  context: ActivitySelectionContext
): ActivityCandidate | null {
  const recent = new Set(context.recentActivityIds ?? []);
  const eligible = candidates.filter(
    (candidate) => candidate.skillId === context.skillId && !recent.has(candidate.id)
  );

  if (!eligible.length) return null;

  const prefer = (type: ActivityCandidate["type"]) =>
    eligible.find((candidate) => candidate.type === type) ?? null;

  switch (context.action) {
    case "start":
    case "practice":
      return prefer("question") ?? prefer("flashcard") ?? eligible[0];
    case "review":
      return prefer("flashcard") ?? prefer("question") ?? eligible[0];
    case "reinforce":
      return (
        eligible.find((candidate) => candidate.type === "question" && candidate.difficulty === "facil") ??
        prefer("question") ??
        prefer("flashcard") ??
        eligible[0]
      );
    case "maintenance":
      return prefer("flashcard") ?? prefer("question") ?? eligible[0];
    case "exam_simulation":
      return prefer("exam") ?? prefer("question") ?? eligible[0];
    default:
      return eligible[0];
  }
}
