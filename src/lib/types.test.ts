import { describe, expect, it } from "vitest";
import { WorkloadLineSchema, type WorkloadLine } from "./types";

const validLine: WorkloadLine = {
  provider: "example-provider",
  model: "example-model",
  requestsPerMonth: 100_000,
  avgInputTokens: 1_200,
  avgOutputTokens: 300,
  taskType: "rag_qa",
  qualityRequirement: "good_enough",
  cachedPrefixShare: 0.6,
  batchableShare: 0,
};

describe("WorkloadLineSchema", () => {
  it("accepts a valid workload line", () => {
    const result = WorkloadLineSchema.safeParse(validLine);
    expect(result.success).toBe(true);
  });

  it("rejects an invalid workload line", () => {
    const result = WorkloadLineSchema.safeParse({
      ...validLine,
      requestsPerMonth: -5, // negative volume
      taskType: "poetry", // not a supported task type
      cachedPrefixShare: 1.5, // share above 1
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const badFields = result.error.issues.map((issue) => issue.path[0]);
      expect(badFields).toEqual(
        expect.arrayContaining(["requestsPerMonth", "taskType", "cachedPrefixShare"]),
      );
    }
  });
});
