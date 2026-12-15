import { describe, expect, it } from "vitest";

// Trivial test that proves the Vitest pipeline (local + CI) runs.
describe("test pipeline", () => {
  it("runs", () => {
    expect(1 + 1).toBe(2);
  });
});
