import { describe, expect, it } from "vitest";
import type { ModelPrice } from "../pricing/types";
import type { WorkloadLine } from "../types";
import { currentMonthlyCost } from "./baseline";

// Fixed test prices, so these tests don't change when real prices do.
const testPrice = (inputPerMTok: number, outputPerMTok: number): ModelPrice => ({
  provider: "Test",
  model: "test-model",
  tier: "mid",
  inputPerMTok,
  outputPerMTok,
  cacheWritePerMTok: null,
  cacheReadPerMTok: null,
  batchDiscount: null,
  batchStacksWithCache: true,
  sourceUrl: "https://example.com",
  checkedOn: "2026-12-17",
});

const line = (overrides: Partial<WorkloadLine> = {}): WorkloadLine => ({
  provider: "OpenAI",
  model: "gpt-6.2-sol",
  requestsPerMonth: 10_000,
  avgInputTokens: 1_000,
  avgOutputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good_enough",
  cachedPrefixShare: 0,
  batchableShare: 0,
  ...overrides,
});

describe("currentMonthlyCost", () => {
  it("prices a typical line", () => {
    // $2 input / $10 output per 1M tokens.
    // Per request: (1,000 × 2 + 500 × 10) / 1,000,000 = 7,000 / 1,000,000 = $0.007
    // Per month:   10,000 × $0.007 = $70
    expect(currentMonthlyCost(line(), testPrice(2, 10))).toBeCloseTo(70, 10);
  });

  it("costs $0 when there are 0 requests", () => {
    // 0 × anything = $0
    expect(currentMonthlyCost(line({ requestsPerMonth: 0 }), testPrice(2, 10))).toBe(0);
  });

  it("prices a high-volume line on a small model", () => {
    // $0.10 input / $0.50 output per 1M tokens.
    // Per request: (200 × 0.10 + 50 × 0.50) / 1,000,000 = (20 + 25) / 1,000,000 = $0.000045
    // Per month:   1,000,000 × $0.000045 = $45
    const highVolume = line({ requestsPerMonth: 1_000_000, avgInputTokens: 200, avgOutputTokens: 50 });
    expect(currentMonthlyCost(highVolume, testPrice(0.1, 0.5))).toBeCloseTo(45, 10);
  });

  it("charges output tokens even with no input", () => {
    // $2 input / $10 output per 1M tokens.
    // Per request: (0 × 2 + 2,000 × 10) / 1,000,000 = $0.02
    // Per month:   2,500 × $0.02 = $50
    const outputOnly = line({ requestsPerMonth: 2_500, avgInputTokens: 0, avgOutputTokens: 2_000 });
    expect(currentMonthlyCost(outputOnly, testPrice(2, 10))).toBeCloseTo(50, 10);
  });

  it("looks the price up in the pricing table when none is passed", () => {
    // Uses the table's gpt-6.2-sol row ($2 / $10), so this matches the first test: $70.
    expect(currentMonthlyCost(line())).toBeCloseTo(70, 10);
  });

  it("throws for a model that isn't in the pricing table", () => {
    expect(() => currentMonthlyCost(line({ model: "not-a-model" }))).toThrow(/No price for model/);
  });
});
