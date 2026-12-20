import { describe, expect, it } from "vitest";
import {
  emptyLine,
  fromIntake,
  restoreLines,
  validateLine,
  type FormLine,
} from "./workload-form";

const filled: FormLine = {
  ...emptyLine(),
  provider: "OpenAI",
  model: "gpt-6.2-sol",
  requestsPerMonth: "40000",
  avgInputTokens: "1500",
  avgOutputTokens: "300",
  cachedPrefixShare: 70,
  batchableShare: 25,
};

describe("validateLine", () => {
  it("turns a filled form line into a WorkloadLine, percentages into shares", () => {
    const result = validateLine(filled);
    expect(result).toMatchObject({
      ok: true,
      line: { requestsPerMonth: 40000, cachedPrefixShare: 0.7, batchableShare: 0.25 },
    });
  });

  it("reports an error for every empty field instead of treating it as 0", () => {
    const result = validateLine(emptyLine());
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(Object.keys(result.errors).sort()).toEqual([
        "avgInputTokens",
        "avgOutputTokens",
        "model",
        "provider",
        "requestsPerMonth",
      ]);
    }
  });

  it.each(["-5", "1.5", "abc"])("rejects %s as a number of requests", (requestsPerMonth) => {
    const result = validateLine({ ...filled, requestsPerMonth });
    expect(result).toEqual({
      ok: false,
      errors: { requestsPerMonth: "Enter a whole number, 0 or more." },
    });
  });
});

describe("restoreLines", () => {
  it("restores what was saved", () => {
    expect(restoreLines(JSON.parse(JSON.stringify([filled])))).toEqual([filled]);
  });

  it("falls back to an empty line for junk, and clears a model we don't price", () => {
    expect(restoreLines(null)).toEqual([emptyLine()]);
    expect(restoreLines([{ ...filled, model: "gpt-old", cachedPrefixShare: 900 }])).toEqual([
      { ...filled, model: "", cachedPrefixShare: 0 },
    ]);
  });
});

describe("fromIntake", () => {
  it("fills the form and remembers which values were inferred", () => {
    const form = fromIntake({
      line: {
        provider: "OpenAI",
        model: "gpt-6.2-sol",
        requestsPerMonth: 40_000,
        avgInputTokens: 3500,
        avgOutputTokens: 300,
        taskType: "chat",
        qualityRequirement: "good_enough",
        cachedPrefixShare: 0.7,
        batchableShare: 0,
      },
      sources: {
        provider: "stated",
        model: "inferred",
        requestsPerMonth: "stated",
        avgInputTokens: "inferred",
        avgOutputTokens: "stated",
        taskType: "stated",
        qualityRequirement: "stated",
        cachedPrefixShare: "inferred",
        batchableShare: "stated",
      },
    });
    expect(form.requestsPerMonth).toBe("40000");
    expect(form.cachedPrefixShare).toBe(70);
    expect(form.inferred).toEqual(["model", "avgInputTokens", "cachedPrefixShare"]);
    expect(validateLine(form).ok).toBe(true);
  });
});
