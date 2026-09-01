import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { chooseNextLearningAction } from "../next-learning-action";
import { deriveMasteryState } from "../mastery";
import { selectActivity } from "../activity-selector";

const evidence = (results: string[]) =>
  results.map((result, index) => ({
    result: result as "correct" | "incorrect",
    created_at: new Date(Date.UTC(2026, 7, 1, 0, index)).toISOString(),
  }));

export function runAdaptiveLearningAssertions() {
  assert.equal(
    chooseNextLearningAction({
      state: "not_evaluated",
      examRelevance: 3,
      daysUntilExam: null,
      recentAccuracy: 0,
      recentErrors: 0,
      prerequisiteGap: false,
    }),
    "start"
  );

  assert.equal(
    chooseNextLearningAction({
      state: "consolidated",
      examRelevance: 5,
      daysUntilExam: 5,
      recentAccuracy: 1,
      recentErrors: 0,
      prerequisiteGap: true,
    }),
    "reinforce"
  );

  assert.equal(
    chooseNextLearningAction({
      state: "developing",
      examRelevance: 3,
      daysUntilExam: null,
      recentAccuracy: 0.4,
      recentErrors: 2,
      prerequisiteGap: false,
    }),
    "practice"
  );

  const consolidated = deriveMasteryState(evidence(["correct", "correct", "correct", "correct", "correct"]));
  assert.equal(consolidated.state, "consolidated");
  assert.equal(consolidated.recentAccuracy, 1);

  const reinforce = deriveMasteryState(evidence(["incorrect", "incorrect", "correct", "incorrect", "incorrect"]));
  assert.equal(reinforce.state, "reinforce");
  assert.equal(reinforce.recentAccuracy, 0.2);

  const recentOnly = deriveMasteryState(
    evidence(["incorrect", "incorrect", "incorrect", "incorrect", "incorrect", "correct", "correct"])
  );
  assert.equal(recentOnly.evidenceCount, 5);
  assert.equal(recentOnly.recentAccuracy, 0.4);

  const selected = selectActivity(
    [
      { id: "q1", skillId: "s1", type: "question", difficulty: "medio" },
      { id: "q2", skillId: "s1", type: "question", difficulty: "facil" },
      { id: "f1", skillId: "s1", type: "flashcard" },
    ],
    {
      action: "reinforce",
      masteryState: "reinforce",
      targetExam: "ESA",
      skillId: "s1",
      recentActivityIds: ["q2"],
    }
  );
  assert.equal(selected?.id, "q1");

  const review = selectActivity(
    [
      { id: "q1", skillId: "s1", type: "question", difficulty: "medio" },
      { id: "f1", skillId: "s1", type: "flashcard" },
    ],
    {
      action: "review",
      masteryState: "consolidated",
      targetExam: "ESA",
      skillId: "s1",
    }
  );
  assert.equal(review?.id, "f1");

  assert.equal(
    chooseNextLearningAction({
      state: "consolidated",
      examRelevance: 5,
      daysUntilExam: 10,
      recentAccuracy: 0.8,
      recentErrors: 0,
      prerequisiteGap: false,
    }),
    "exam_simulation"
  );
}

describe("adaptive learning assertions spec", () => {
  it("runs all adaptive learning assertions", () => {
    runAdaptiveLearningAssertions();
  });
});
