import { describe, expect, it } from "vitest";
import { PRICES } from "../pricing/prices";
import { TASK_TYPES } from "../types";
import { getTier, meetsRequirement, TIERS } from "./tiers";

describe("TIERS", () => {
  it.each(TASK_TYPES)("places every priced model for %s", (taskType) => {
    for (const price of PRICES) {
      expect(TIERS[taskType][price.model], price.model).toBeDefined();
    }
  });

  it("has no placement for a model that is not priced", () => {
    const priced = new Set(PRICES.map((p) => p.model));
    for (const taskType of TASK_TYPES) {
      for (const model of Object.keys(TIERS[taskType])) {
        expect(priced.has(model), model).toBe(true);
      }
    }
  });

  it("caps every smallest model: never frontier, never good_enough for code or agentic", () => {
    for (const { model } of PRICES.filter((p) => p.tier === "small")) {
      for (const taskType of TASK_TYPES) {
        expect(getTier(taskType, model), `${model} on ${taskType}`).not.toBe("frontier");
      }
      expect(getTier("code_generation", model), model).not.toBe("good_enough");
      expect(getTier("agentic", model), model).not.toBe("good_enough");
    }
  });

  it("throws for an unknown model", () => {
    expect(() => getTier("chat", "made-up-model")).toThrow(/No quality tier/);
  });
});

describe("meetsRequirement", () => {
  it("frontier meets every requirement", () => {
    expect(meetsRequirement("frontier", "frontier")).toBe(true);
    expect(meetsRequirement("frontier", "good_enough")).toBe(true);
    expect(meetsRequirement("frontier", "cheapest")).toBe(true);
  });

  it("good_enough meets good_enough and cheapest, not frontier", () => {
    expect(meetsRequirement("good_enough", "frontier")).toBe(false);
    expect(meetsRequirement("good_enough", "good_enough")).toBe(true);
    expect(meetsRequirement("good_enough", "cheapest")).toBe(true);
  });

  it("cheapest_that_works meets only cheapest; not_suitable meets nothing", () => {
    expect(meetsRequirement("cheapest_that_works", "good_enough")).toBe(false);
    expect(meetsRequirement("cheapest_that_works", "cheapest")).toBe(true);
    expect(meetsRequirement("not_suitable", "cheapest")).toBe(false);
  });
});
