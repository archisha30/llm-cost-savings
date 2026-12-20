import { describe, expect, it } from "vitest";
import { PRICES } from "../pricing/prices";
import { TASK_TYPES, type WorkloadLine } from "../types";
import { roundCents } from "./money";
import {
  optimizeLine,
  optimizeWorkload,
  PROVIDER_SWITCH_WARNING,
  type LineResult,
} from "./optimize";

// These tests use the real tables (prices.ts, checked 2026-12-17, and
// tiers.ts), so the hand-worked numbers below must be redone if a price or
// tier changes. Prices are USD per 1M tokens, so
//   cost = requests × (input tokens × input price + output tokens × output price) / 1,000,000

const line = (overrides: Partial<WorkloadLine>): WorkloadLine => ({
  provider: "Anthropic",
  model: "Claude Fable 5.2",
  requestsPerMonth: 1000,
  avgInputTokens: 1000,
  avgOutputTokens: 1000,
  taskType: "code_generation",
  qualityRequirement: "frontier",
  cachedPrefixShare: 0,
  batchableShare: 0,
  ...overrides,
});

// Counted in whole cents, so "exactly equal" means equal to the cent and is
// not upset by floating-point dust such as 0.1 + 0.2.
const cents = (usd: number) => Math.round(usd * 100);
const sumOfLeversInCents = (r: LineResult) =>
  Object.values(r.leverSavings).reduce((sum, saving) => sum + cents(saving), 0);
const totalSavingInCents = (r: LineResult) => cents(r.baselineCost) - cents(r.finalCost);

describe("optimizeLine", () => {
  it("frontier requirement: keeps the model, no downgrade", () => {
    // Fable 5.2 ($8 in / $40 out): 1000 × (1000×8 + 1000×40) / 1M = $48.
    // No downgrade, cache or batch. Routing: 30% of requests go to Haiku 5.5
    // ($0.10 / $0.50): 1000 × (1000×0.1 + 1000×0.5) / 1M = $0.60.
    //   0.7 × 48 + 0.3 × 0.60 = 33.60 + 0.18 = $33.78, so routing saves $14.22.
    // Commitment: final = 80% of 33.78 = 27.024, rounded to $27.02, so it
    // saves 33.78 - 27.02 = $6.76.
    const r = optimizeLine(line({}));
    expect(r.recommendedModel).toEqual({ provider: "Anthropic", model: "Claude Fable 5.2" });
    expect(r.baselineCost).toBe(48);
    expect(r.leverSavings.downgrade).toBe(0);
    expect(r.leverSavings.routing).toBe(14.22);
    expect(r.leverSavings.commitment).toBe(6.76);
    expect(r.finalCost).toBe(27.02);
  });

  it("cheapest requirement on a frontier model: downgrades", () => {
    // gpt-6.3-astra ($8 / $40), 10,000 requests of 1000 in / 100 out:
    //   10,000 × (1000×8 + 100×40) / 1M = $120.
    // Every model is at least cheapest_that_works for classification. The
    // cheapest is Ministral 3 (3B) ($0.10 / $0.10):
    //   10,000 × (1000×0.1 + 100×0.1) / 1M = $1.10, so downgrade saves $118.90.
    // Ministral has no caching and batch share is 0. Commitment: 20% of 1.10 = $0.22.
    const r = optimizeLine(
      line({
        provider: "OpenAI",
        model: "gpt-6.3-astra",
        requestsPerMonth: 10_000,
        avgOutputTokens: 100,
        taskType: "classification_extraction",
        qualityRequirement: "cheapest",
      }),
    );
    expect(r.recommendedModel).toEqual({ provider: "Mistral", model: "Ministral 3 (3B)" });
    expect(r.baselineCost).toBe(120);
    expect(r.leverSavings.downgrade).toBe(118.9);
    expect(r.leverSavings.commitment).toBe(0.22);
    expect(r.finalCost).toBe(0.88);
    expect(r.top3Options[0].model).toBe("Ministral 3 (3B)");
    expect(r.top3Options).toHaveLength(3);
  });

  it("caching is priced on the recommended model, not the current one", () => {
    // Fable 5.2, 1000 requests of 10,000 input tokens, no output: 1000 × 10,000 × 8 / 1M = $80.
    // Cheapest good_enough-or-better model for rag_qa is Haiku 5.5 ($0.10 input),
    // tied with gpt-6-luna on price; the tie goes to the provider name A-Z.
    //   After downgrade: 1000 × 10,000 × 0.1 / 1M = $1.00.
    // Caching half the input on Haiku: 90% reads at $0.01, 10% writes at $0.125
    //   = $0.0215 per 1M cached tokens.
    //   1000 × (5000×0.1 + 5000×0.0215) / 1M = $0.6075, rounded to $0.61,
    //   so caching saves $0.39.
    // On Fable's cache prices (0.9×0.2 + 0.1×10 = 1.18) it would have been
    //   80 - 1000 × (5000×8 + 5000×1.18) / 1M = 80 - 45.90 = $34.10. We must not get that.
    const r = optimizeLine(
      line({
        avgInputTokens: 10_000,
        avgOutputTokens: 0,
        taskType: "rag_qa",
        qualityRequirement: "good_enough",
        cachedPrefixShare: 0.5,
      }),
    );
    expect(r.recommendedModel.model).toBe("Claude Haiku 5.5");
    expect(r.leverSavings.downgrade).toBe(79);
    expect(r.leverSavings.caching).toBe(0.39);
    expect(r.leverSavings.caching).not.toBeCloseTo(34.1, 1);
  });

  it("batch saving is 0 when nothing is batchable", () => {
    // Same $48 Fable line as the first test. With 0% batchable, no batch saving.
    // With 50% batchable at a 50% discount: 48 × 0.5 × 0.5 = $12.
    expect(optimizeLine(line({ batchableShare: 0 })).leverSavings.batch).toBe(0);
    expect(optimizeLine(line({ batchableShare: 0.5 })).leverSavings.batch).toBe(12);
  });

  it("batch and caching don't stack where the provider says so: batch wins", () => {
    // gpt-oss-120b on Groq ($0.33 in, $0.17 cached), 1,000,000 requests of
    // 1000 input tokens, no output, everything cacheable and batchable.
    //   Baseline: 1,000,000 × 1000 × 0.33 / 1M = $330.
    //   Caching:  0.9×0.17 + 0.1×0.33 = 0.186 per 1M → $186 (saves $144).
    //   Batch without caching: 330 × 0.5 = $165, cheaper than $186, so batch
    //   adds only 186 - 165 = $21. Stacking would have claimed 186 × 0.5 = $93.
    const r = optimizeLine(
      line({
        provider: "Groq",
        model: "gpt-oss-120b",
        requestsPerMonth: 1_000_000,
        avgOutputTokens: 0,
        taskType: "chat",
        cachedPrefixShare: 1,
        batchableShare: 1,
      }),
    );
    expect(r.baselineCost).toBe(330);
    expect(r.leverSavings.caching).toBe(144);
    expect(r.leverSavings.batch).toBe(21);
  });

  it("batch and caching don't stack where the docs are silent: caching wins", () => {
    // Mistral Large 4 ($0.70 in, $0.07 cached), same traffic.
    //   Baseline $700. Caching: 0.9×0.07 + 0.1×0.70 = 0.133 per 1M → $133.
    //   Batch without caching: 700 × 0.5 = $350, worse than $133, so batch adds $0.
    const r = optimizeLine(
      line({
        provider: "Mistral",
        model: "Mistral Large 4",
        requestsPerMonth: 1_000_000,
        avgOutputTokens: 0,
        taskType: "chat",
        cachedPrefixShare: 1,
        batchableShare: 1,
      }),
    );
    expect(r.leverSavings.caching).toBe(567);
    expect(r.leverSavings.batch).toBe(0);
  });

  it("routing is 0 when a downgrade happened", () => {
    // gpt-6.3-astra on code_generation, good_enough: the cheapest qualifying
    // model is gemini-4-hydrogen ($1.50 / $7.50):
    //   1000 × (1000×1.5 + 1000×7.5) / 1M = $9 against $48, saving $39.
    // We already replaced the model, so there is nothing left to route away from.
    const r = optimizeLine(
      line({ provider: "OpenAI", model: "gpt-6.3-astra", qualityRequirement: "good_enough" }),
    );
    expect(r.recommendedModel.model).toBe("gemini-4-hydrogen");
    expect(r.leverSavings.downgrade).toBe(39);
    expect(r.leverSavings.routing).toBe(0);
  });

  it("flags a recommendation from a different provider, with a warning", () => {
    // gpt-6.3-astra → gemini-4-hydrogen (see the routing test above).
    const r = optimizeLine(
      line({ provider: "OpenAI", model: "gpt-6.3-astra", qualityRequirement: "good_enough" }),
    );
    expect(r.recommendedModel.provider).toBe("Google Gemini");
    expect(r.switchesProvider).toBe(true);
    expect(r.warning).toBe(PROVIDER_SWITCH_WARNING);
  });

  it("does not flag a cheaper model from the same provider, or no change at all", () => {
    // Fable 5.2 → Haiku 5.5 for rag_qa stays with Anthropic.
    const sameProvider = optimizeLine(
      line({ taskType: "rag_qa", qualityRequirement: "good_enough" }),
    );
    expect(sameProvider.recommendedModel).toEqual({
      provider: "Anthropic",
      model: "Claude Haiku 5.5",
    });
    for (const r of [sameProvider, optimizeLine(line({}))]) {
      expect(r.switchesProvider).toBe(false);
      expect(r.warning).toBeNull();
    }
  });

  it("good_enough chat never goes from a flagship to a smallest model", () => {
    for (const flagship of PRICES.filter((p) => p.tier === "flagship")) {
      const r = optimizeLine(
        line({
          provider: flagship.provider,
          model: flagship.model,
          taskType: "chat",
          qualityRequirement: "good_enough",
        }),
      );
      const picked = PRICES.find((p) => p.model === r.recommendedModel.model);
      expect(picked?.tier, `${flagship.model} → ${picked?.model}`).not.toBe("small");
    }
  });

  it("lever savings add up exactly to baseline minus final (no double counting)", () => {
    // Every lever but downgrade is active. Fable 5.2, agentic, frontier,
    // 2000 requests of 4000 in / 500 out, 75% cached prefix, 40% batchable.
    //   Baseline:   2000 × (4000×8 + 500×40) / 1M                      = $104.00
    //   Caching:    3000 cached tokens at 0.9×0.2 + 0.1×10 = 1.18
    //               2000 × (1000×8 + 3000×1.18 + 500×40) / 1M          = $63.08 (saves $40.92)
    //   Batch:      63.08 × (1 - 0.4×0.5) = 50.464                     → $50.46 (saves $12.62)
    //   Routing:    Haiku after caching and batch:
    //               2000 × (1000×0.1 + 3000×0.0215 + 500×0.5) / 1M × 0.8 = 0.6632
    //               0.7 × 50.464 + 0.3 × 0.6632 = 35.52376             → $35.52 (saves $14.94)
    //   Commitment: 35.52376 × 0.8 = 28.419008                         → $28.42 (saves $7.10)
    //   Levers: 0 + 40.92 + 12.62 + 14.94 + 7.10 = 75.58 = 104 - 28.42
    const r = optimizeLine(
      line({
        requestsPerMonth: 2000,
        avgInputTokens: 4000,
        avgOutputTokens: 500,
        taskType: "agentic",
        cachedPrefixShare: 0.75,
        batchableShare: 0.4,
      }),
    );
    expect(r.baselineCost).toBe(104);
    expect(r.leverSavings.caching).toBe(40.92);
    expect(r.leverSavings.batch).toBe(12.62);
    expect(r.leverSavings.routing).toBe(14.94);
    expect(r.leverSavings.commitment).toBe(7.1);
    expect(r.finalCost).toBe(28.42);
    expect(sumOfLeversInCents(r)).toBe(totalSavingInCents(r));
  });

  it("the no-double-counting invariant holds for every model, task and requirement", () => {
    for (const price of PRICES) {
      for (const taskType of TASK_TYPES) {
        for (const qualityRequirement of ["frontier", "good_enough", "cheapest"] as const) {
          const r = optimizeLine(
            line({
              provider: price.provider,
              model: price.model,
              requestsPerMonth: 50_000,
              avgInputTokens: 3000,
              avgOutputTokens: 400,
              taskType,
              qualityRequirement,
              cachedPrefixShare: 0.6,
              batchableShare: 0.3,
            }),
          );
          expect(sumOfLeversInCents(r)).toBe(totalSavingInCents(r));
          for (const saving of Object.values(r.leverSavings)) {
            expect(saving).toBeGreaterThanOrEqual(0);
            expect(saving).toBe(roundCents(saving));
          }
        }
      }
    }
  });

  it("already-efficient setup: the only saving is the 20% commitment", () => {
    // Ministral 3 (3B) is the cheapest model in the table ($0.10 / $0.10) and
    // the smallest Mistral model, so there is nothing to downgrade or route to.
    // No cached prefix and nothing batchable.
    //   100,000 × (1000×0.1 + 1000×0.1) / 1M = $20; commitment 20% = $4; final $16.
    const r = optimizeLine(
      line({
        provider: "Mistral",
        model: "Ministral 3 (3B)",
        requestsPerMonth: 100_000,
        taskType: "chat",
        qualityRequirement: "cheapest",
      }),
    );
    expect(r.baselineCost).toBe(20);
    expect(r.leverSavings).toEqual({
      downgrade: 0,
      caching: 0,
      batch: 0,
      routing: 0,
      commitment: 4,
    });
    expect(r.finalCost).toBe(16);
  });
});

describe("optimizeWorkload", () => {
  it("adds up the lines and multiplies by 12 for the year", () => {
    // The $120 → $0.88 Astra line plus the $20 → $16 Ministral line:
    //   monthly baseline 140, final 16.88; annual baseline 1680, final 202.56.
    const result = optimizeWorkload([
      line({
        provider: "OpenAI",
        model: "gpt-6.3-astra",
        requestsPerMonth: 10_000,
        avgOutputTokens: 100,
        taskType: "classification_extraction",
        qualityRequirement: "cheapest",
      }),
      line({
        provider: "Mistral",
        model: "Ministral 3 (3B)",
        requestsPerMonth: 100_000,
        taskType: "chat",
        qualityRequirement: "cheapest",
      }),
    ]);
    //   Commitment: (0.22 + 4) × 12 = $50.64 a year.
    expect(result.lines).toHaveLength(2);
    expect(result.monthly.baselineCost).toBe(140);
    expect(result.monthly.finalCost).toBe(16.88);
    expect(result.monthly.savings).toBe(123.12);
    expect(result.annual.baselineCost).toBe(1680);
    expect(result.annual.finalCost).toBe(202.56);
    expect(result.annual.leverSavings.commitment).toBe(50.64);
  });
});

describe("roundCents", () => {
  it("rounds to whole cents and removes floating-point dust", () => {
    expect(roundCents(27.024)).toBe(27.02);
    expect(roundCents(6.756)).toBe(6.76);
    expect(roundCents(48 - 33.78)).toBe(14.22);
  });
});
