import type { QuestionDifficulty } from "@/types";

export type MasteryState =
  | "not_evaluated"
  | "reinforce"
  | "developing"
  | "consolidated"
  | "maintenance";

export type EvidenceResult = "correct" | "incorrect" | "partial" | "completed" | "failed";

export interface MasteryEvidence {
  result: EvidenceResult;
  difficulty?: QuestionDifficulty | null;
  created_at: string;
}

/**
 * Deterministic V1 rule set. It deliberately uses a small recent window and
 * never asks an LLM to decide mastery.
 */
export function deriveMasteryState(
  evidence: MasteryEvidence[],
  previousState?: MasteryState | null,
  now = new Date()
): { state: MasteryState; evidenceCount: number; recentAccuracy: number } {
  const recent = [...evidence]
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, 5);

  const evidenceCount = recent.length;
  if (evidenceCount === 0) {
    return { state: "not_evaluated", evidenceCount: 0, recentAccuracy: 0 };
  }

  const positive = recent.filter(
    (item) => item.result === "correct" || item.result === "completed"
  ).length;
  const recentAccuracy = positive / evidenceCount;

  let state: MasteryState;
  if (evidenceCount < 3) {
    state = "developing";
  } else if (recentAccuracy <= 0.4) {
    state = "reinforce";
  } else if (evidenceCount >= 5 && recentAccuracy >= 0.8) {
    state = "consolidated";
  } else {
    state = "developing";
  }

  if (
    previousState === "consolidated" &&
    state === "consolidated" &&
    recent[0] &&
    Date.parse(recent[0].created_at) < now.getTime() - 30 * 24 * 60 * 60 * 1000
  ) {
    state = "maintenance";
  }

  return { state, evidenceCount, recentAccuracy };
}
