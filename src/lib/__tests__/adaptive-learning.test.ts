import { describe, expect, it } from "vitest";
import { chooseNextLearningAction } from "../next-learning-action";
import { deriveMasteryState } from "../mastery";
import { selectActivity, type ActivityCandidate } from "../activity-selector";

const evidence = (results: string[], start = "2026-08-01T00:00:00Z") =>
  results.map((result, index) => ({
    result: result as "correct" | "incorrect",
    created_at: new Date(Date.parse(start) + index * 60_000).toISOString(),
  }));

const context = (action: Parameters<typeof selectActivity>[1]["action"], recentActivityIds: string[] = []) => ({
  action,
  masteryState: "developing" as const,
  targetExam: "ESA",
  skillId: "s1",
  recentActivityIds,
});

describe("adaptive learning engine", () => {
  it("starts an unevaluated skill", () => {
    const result = chooseNextLearningAction({ state: "not_evaluated", examRelevance: 3, daysUntilExam: null, recentAccuracy: 0, recentErrors: 0, prerequisiteGap: false });
    expect(result).toBe("start");
  });

  it("reinforces a prerequisite gap before anything else", () => {
    const result = chooseNextLearningAction({ state: "consolidated", examRelevance: 5, daysUntilExam: 5, recentAccuracy: 1, recentErrors: 0, prerequisiteGap: true });
    expect(result).toBe("reinforce");
  });

  it("requests practice after repeated recent errors", () => {
    const result = chooseNextLearningAction({ state: "developing", examRelevance: 3, daysUntilExam: null, recentAccuracy: 0.4, recentErrors: 2, prerequisiteGap: false });
    expect(result).toBe("practice");
  });

  it("moves a strong five-item streak to consolidated", () => {
    const result = deriveMasteryState(evidence(["correct", "correct", "correct", "correct", "correct"]));
    expect(result.state).toBe("consolidated");
    expect(result.recentAccuracy).toBe(1);
  });

  it("marks weak recent performance for reinforcement", () => {
    const result = deriveMasteryState(evidence(["incorrect", "incorrect", "correct", "incorrect", "incorrect"]));
    expect(result.state).toBe("reinforce");
    expect(result.recentAccuracy).toBe(0.2);
  });

  it("uses only the five most recent evidences", () => {
    const result = deriveMasteryState(evidence(["incorrect", "incorrect", "incorrect", "incorrect", "incorrect", "correct", "correct"]));
    expect(result.evidenceCount).toBe(5);
    expect(result.recentAccuracy).toBe(0.4);
    expect(result.state).toBe("reinforce");
  });

  it("avoids recently used activities", () => {
    const candidates: ActivityCandidate[] = [
      { id: "q1", skillId: "s1", type: "question", difficulty: "medio" },
      { id: "q2", skillId: "s1", type: "question", difficulty: "facil" },
      { id: "f1", skillId: "s1", type: "flashcard" },
    ];
    expect(selectActivity(candidates, context("reinforce", ["q2"]))?.id).toBe("q1");
  });

  it("prefers a flashcard for review", () => {
    const candidates: ActivityCandidate[] = [
      { id: "q1", skillId: "s1", type: "question", difficulty: "medio" },
      { id: "f1", skillId: "s1", type: "flashcard" },
    ];
    expect(selectActivity(candidates, { ...context("review"), masteryState: "consolidated" })?.id).toBe("f1");
  });

  it("prefers an easy question for reinforcement", () => {
    const candidates: ActivityCandidate[] = [
      { id: "q1", skillId: "s1", type: "question", difficulty: "medio" },
      { id: "q2", skillId: "s1", type: "question", difficulty: "facil" },
      { id: "f1", skillId: "s1", type: "flashcard" },
    ];
    expect(selectActivity(candidates, context("reinforce"))?.id).toBe("q2");
  });

  it("falls back safely when an easy reinforcement question is unavailable", () => {
    const candidates: ActivityCandidate[] = [
      { id: "q1", skillId: "s1", type: "question", difficulty: "medio" },
      { id: "f1", skillId: "s1", type: "flashcard" },
    ];
    expect(selectActivity(candidates, context("reinforce"))?.id).toBe("q1");
  });

  it("prefers an exam candidate for exam simulation", () => {
    const candidates: ActivityCandidate[] = [
      { id: "q1", skillId: "s1", type: "question", difficulty: "medio" },
      { id: "e1", skillId: "s1", type: "exam", exam: "ESA" },
    ];
    expect(selectActivity(candidates, context("exam_simulation"))?.id).toBe("e1");
  });

  it("does not return a recently used activity when alternatives exist", () => {
    const candidates: ActivityCandidate[] = [
      { id: "f1", skillId: "s1", type: "flashcard" },
      { id: "q1", skillId: "s1", type: "question", difficulty: "medio" },
    ];
    expect(selectActivity(candidates, context("review", ["f1"]))?.id).toBe("q1");
  });

  it("prefers exam simulation when the exam is near and relevance is high", () => {
    const result = chooseNextLearningAction({ state: "consolidated", examRelevance: 5, daysUntilExam: 10, recentAccuracy: 0.8, recentErrors: 0, prerequisiteGap: false });
    expect(result).toBe("exam_simulation");
  });
});
