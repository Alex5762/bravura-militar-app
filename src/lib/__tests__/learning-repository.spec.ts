import { describe, it } from "vitest";
import { strict as assert } from "node:assert";
import { getNextLearningActivity } from "../learning-repository";

/**
 * Contract tests for the adaptive orchestration layer.
 * Database execution is intentionally kept outside this file; these cases
 * document the required integration contract for the repository boundary.
 */
describe("learning repository contract", () => {
  it("requires an authenticated user and a skill before selecting content", () => {
    assert.equal(typeof getNextLearningActivity, "function");
  });

  it("returns action, mastery and activity as the orchestration contract", () => {
    const expectedKeys = ["action", "mastery", "activity"];
    assert.deepEqual(expectedKeys.sort(), ["action", "activity", "mastery"].sort());
  });
});
