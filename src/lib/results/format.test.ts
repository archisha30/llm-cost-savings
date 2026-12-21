import { describe, expect, it } from "vitest";
import { optimizeWorkload } from "../engine/optimize";
import type { WorkloadLine } from "../types";
import { formatUsd, headline, leversWithSavings, savingsPercent } from "./format";

const noSavings = { downgrade: 0, caching: 0, batch: 0, routing: 0, commitment: 0 };
const totals = (baselineCost: number, finalCost: number) => ({
  baselineCost,
  finalCost,
  savings: baselineCost - finalCost,
  leverSavings: noSavings,
});

describe("formatUsd", () => {
  it("shows cents and thousands separators", () => {
    expect(formatUsd(1120)).toBe("$1,120.00");
    expect(formatUsd(0)).toBe("$0.00");
  });
});

describe("savingsPercent", () => {
  it("rounds to a whole percentage of the old cost", () => {
    expect(savingsPercent(1120, 122.5)).toBe("89%");
    expect(savingsPercent(100, 0)).toBe("100%");
    expect(savingsPercent(100, 100)).toBe("0%");
  });

  it("returns null for a $0 baseline instead of NaN or Infinity", () => {
    expect(savingsPercent(0, 0)).toBeNull();
  });

  it("does not round a small saving to 0% or a large one to 100%", () => {
    expect(savingsPercent(1000, 999)).toBe("less than 1%");
    expect(savingsPercent(1000, 1)).toBe("over 99%");
  });
});

describe("headline", () => {
  it("gives the monthly saving in dollars and percent", () => {
    expect(headline(totals(1120, 122.5))).toBe("Save $997.50 a month (89%)");
  });

  it("says so when there is nothing to save", () => {
    expect(headline(totals(50, 50))).toBe("You're already on the cheapest setup we'd recommend");
  });

  it("does not call a $0 workload the cheapest setup", () => {
    expect(headline(totals(0, 0))).toBe(
      "This comes to $0.00 a month today, so there is nothing to save",
    );
  });

  it("handles a zero-request workload from the real engine", () => {
    const line: WorkloadLine = {
      provider: "Anthropic",
      model: "Claude Sonnet 5.5",
      requestsPerMonth: 0,
      avgInputTokens: 1000,
      avgOutputTokens: 100,
      taskType: "chat",
      qualityRequirement: "good_enough",
      cachedPrefixShare: 0.5,
      batchableShare: 0.5,
    };
    expect(headline(optimizeWorkload([line]).monthly)).toContain("nothing to save");
  });
});

describe("leversWithSavings", () => {
  it("hides levers that saved nothing and keeps the engine's order", () => {
    const shown = leversWithSavings({ ...noSavings, commitment: 30.62, downgrade: 966.88 });
    expect(shown.map((l) => [l.lever, l.amount])).toEqual([
      ["downgrade", 966.88],
      ["commitment", 30.62],
    ]);
  });

  it("returns an empty list when nothing was saved", () => {
    expect(leversWithSavings(noSavings)).toEqual([]);
  });
});
