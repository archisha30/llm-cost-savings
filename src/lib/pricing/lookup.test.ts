import { describe, expect, it } from "vitest";
import { getPrice } from "./lookup";
import { PRICES } from "./prices";

describe("getPrice", () => {
  it("returns the price row for a known model", () => {
    const price = getPrice("OpenAI", "gpt-6.2-sol");
    expect(price.inputPerMTok).toBe(2);
    expect(price.outputPerMTok).toBe(10);
  });

  it("ignores case and surrounding spaces", () => {
    expect(getPrice(" openai ", "GPT-6.2-SOL").model).toBe("gpt-6.2-sol");
  });

  it("throws a clear error for an unknown model", () => {
    expect(() => getPrice("OpenAI", "gpt-1")).toThrow(/No price for model "gpt-1" from OpenAI/);
  });

  it("throws a clear error for an unknown provider", () => {
    expect(() => getPrice("Nope AI", "any")).toThrow(/Unknown provider "Nope AI"/);
  });
});

describe("pricing table", () => {
  it.each(PRICES.map((p) => [`${p.provider} ${p.model}`, p] as const))(
    "%s has positive prices, a valid discount and an https source",
    (_name, p) => {
      expect(p.inputPerMTok).toBeGreaterThan(0);
      expect(p.outputPerMTok).toBeGreaterThan(0);
      if (p.cacheWritePerMTok !== null) expect(p.cacheWritePerMTok).toBeGreaterThan(0);
      if (p.cacheReadPerMTok !== null) expect(p.cacheReadPerMTok).toBeGreaterThan(0);
      if (p.batchDiscount !== null) {
        expect(p.batchDiscount).toBeGreaterThan(0);
        expect(p.batchDiscount).toBeLessThanOrEqual(1);
      }
      expect(p.sourceUrl.startsWith("https://")).toBe(true);
      expect(p.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    },
  );

  it("has no duplicate provider + model pairs", () => {
    const keys = PRICES.map((p) => `${p.provider}|${p.model}`.toLowerCase());
    expect(new Set(keys).size).toBe(keys.length);
  });
});
