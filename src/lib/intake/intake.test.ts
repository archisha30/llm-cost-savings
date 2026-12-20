import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WorkloadLineSchema } from "../types";
import { getIntakeKey } from "./config";
import type { CallLlm } from "./gemini";
import { handleIntake } from "./handle-intake";
import { createMemoryLimits, DAILY_CAP_USD } from "./limits";
import { INTAKE_JSON_SCHEMA, IntakeOutputSchema, type IntakeOutput } from "./schema";

// No test here calls a real LLM: callLlm is always a fake.

const validOutput = (): IntakeOutput => ({
  lines: [
    {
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
        provider: "inferred",
        model: "inferred",
        requestsPerMonth: "stated",
        avgInputTokens: "inferred",
        avgOutputTokens: "inferred",
        taskType: "stated",
        qualityRequirement: "inferred",
        cachedPrefixShare: "inferred",
        batchableShare: "inferred",
      },
    },
  ],
});

/** A fake LLM that always answers with this text. */
const answering = (text: string) =>
  vi.fn<CallLlm>(async () => ({ text, usage: { inputTokens: 1500, outputTokens: 400 } }));

const post = (body: unknown, ip = "1.2.3.4") =>
  new Request("http://localhost/api/intake", {
    method: "POST",
    headers: { "x-forwarded-for": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

const ask = { description: "A support bot, 40k chats a month" };

/** Status and body of a failed call, after checking it carries no lines. */
async function failure(response: Response) {
  const body = await response.json();
  expect(Object.keys(body)).toEqual(["error"]);
  return { status: response.status, code: body.error.code, message: body.error.message };
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("IntakeOutputSchema", () => {
  it("accepts valid output", () => {
    expect(IntakeOutputSchema.safeParse(validOutput()).success).toBe(true);
  });

  it.each([
    ["a share above 1", { cachedPrefixShare: 1.2 }],
    ["a negative share", { batchableShare: -0.1 }],
    ["negative tokens", { avgInputTokens: -100 }],
    ["fractional requests", { requestsPerMonth: 10.5 }],
    ["an unknown task type", { taskType: "poetry" }],
    ["a model from another provider", { provider: "Anthropic" }],
  ])("rejects %s", (_name, change) => {
    const output = validOutput();
    Object.assign(output.lines[0].line, change);
    expect(IntakeOutputSchema.safeParse(output).success).toBe(false);
  });

  it("rejects a line that doesn't say where every value came from", () => {
    const output = validOutput();
    delete (output.lines[0].sources as Partial<IntakeOutput["lines"][0]["sources"]>).model;
    expect(IntakeOutputSchema.safeParse(output).success).toBe(false);
  });

  it("asks Gemini for exactly the fields it checks", () => {
    type Node = { required: string[]; properties: Record<string, Node>; items: Node };
    const item = (INTAKE_JSON_SCHEMA as unknown as Node).properties.lines.items;
    const fields = Object.keys(WorkloadLineSchema.shape).sort();
    expect([...item.properties.line.required].sort()).toEqual(fields);
    expect([...item.properties.sources.required].sort()).toEqual(fields);
  });
});

describe("handleIntake", () => {
  it("returns the checked lines", async () => {
    const response = await handleIntake(post(ask), {
      callLlm: answering(JSON.stringify(validOutput())),
      limits: createMemoryLimits(),
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(validOutput());
  });

  it("returns an error, not an exception, when the LLM call throws", async () => {
    const response = await handleIntake(post(ask), {
      callLlm: async () => {
        throw new Error("network down");
      },
      limits: createMemoryLimits(),
    });
    expect(await failure(response)).toMatchObject({ status: 502, code: "llm_failed" });
  });

  it("reports a timeout as a timeout", async () => {
    const response = await handleIntake(post(ask), {
      callLlm: async () => {
        throw new DOMException("too slow", "TimeoutError");
      },
      limits: createMemoryLimits(),
    });
    expect(await failure(response)).toMatchObject({ status: 504, code: "timeout" });
  });

  it("rejects an answer that is not valid JSON", async () => {
    const response = await handleIntake(post(ask), {
      callLlm: answering('{"lines": [{"line": {"provi'),
      limits: createMemoryLimits(),
    });
    expect(await failure(response)).toMatchObject({ status: 502, code: "bad_output" });
  });

  it("drops the whole answer when one line is bad, even if another is fine", async () => {
    const output = validOutput();
    const bad = validOutput().lines[0];
    bad.line.cachedPrefixShare = 7;
    output.lines.push(bad);
    const response = await handleIntake(post(ask), {
      callLlm: answering(JSON.stringify(output)),
      limits: createMemoryLimits(),
    });
    expect(await failure(response)).toMatchObject({ status: 502, code: "bad_output" });
  });

  it("asks for a better description when no workload was found", async () => {
    const response = await handleIntake(post({ description: "hello" }), {
      callLlm: answering('{"lines": []}'),
      limits: createMemoryLimits(),
    });
    expect(await failure(response)).toMatchObject({ status: 422, code: "no_workload" });
  });

  it.each([
    ["1,001 characters", { description: "a".repeat(1001) }],
    ["an empty description", { description: "  " }],
    ["a body that isn't JSON", "not json"],
  ])("rejects %s with a 400 and never calls the LLM", async (_name, body) => {
    const callLlm = answering("");
    const response = await handleIntake(post(body), { callLlm, limits: createMemoryLimits() });
    expect(await failure(response)).toMatchObject({ status: 400, code: "bad_request" });
    expect(callLlm).not.toHaveBeenCalled();
  });

  it("says the intake is off when there is no LLM to call", async () => {
    const response = await handleIntake(post(ask), {
      callLlm: null,
      limits: createMemoryLimits(),
    });
    expect(await failure(response)).toMatchObject({ status: 503, message: "AI intake is off" });
  });

  it("blocks the 6th call from one IP within an hour, but not another IP", async () => {
    let now = Date.parse("2026-12-20T10:00:00Z");
    const callLlm = answering(JSON.stringify(validOutput()));
    const deps = { callLlm, limits: createMemoryLimits(() => now) };

    for (let call = 1; call <= 5; call++) {
      expect((await handleIntake(post(ask), deps)).status).toBe(200);
    }
    const sixth = await handleIntake(post(ask), deps);
    expect(await failure(sixth)).toMatchObject({ status: 429, code: "rate_limited" });
    expect(callLlm).toHaveBeenCalledTimes(5);

    expect((await handleIntake(post(ask, "5.6.7.8"), deps)).status).toBe(200);
    now += 60 * 60 * 1000;
    expect((await handleIntake(post(ask), deps)).status).toBe(200);
  });

  it("stops calling the LLM once today's budget is used, and starts again the next day", async () => {
    let now = Date.parse("2026-12-20T10:00:00Z");
    const callLlm = answering(JSON.stringify(validOutput()));
    const limits = createMemoryLimits(() => now);
    await limits.reserveSpend(DAILY_CAP_USD);

    const blocked = await handleIntake(post(ask), { callLlm, limits });
    expect(await failure(blocked)).toMatchObject({ status: 503, code: "budget_reached" });
    expect(callLlm).not.toHaveBeenCalled();

    now = Date.parse("2026-12-21T00:00:00Z");
    expect((await handleIntake(post(ask), { callLlm, limits })).status).toBe(200);
  });
});

describe("createMemoryLimits", () => {
  it("counts money set aside by calls still running, and gives back what wasn't used", async () => {
    const limits = createMemoryLimits();
    expect(await limits.reserveSpend(0.6)).toBe(true);
    // The first call hasn't finished, but its $0.60 already counts.
    expect(await limits.reserveSpend(0.6)).toBe(false);
    // It really cost $0.10, so there is room again.
    await limits.settleSpend(0.6, 0.1);
    expect(await limits.reserveSpend(0.6)).toBe(true);
  });
});

describe("kill switch", () => {
  it("is on only with a key and without INTAKE_ENABLED=false", () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("INTAKE_ENABLED", "true");
    expect(getIntakeKey()).toBeNull();
    vi.stubEnv("GEMINI_API_KEY", "fake-key");
    expect(getIntakeKey()).toBe("fake-key");
    vi.stubEnv("INTAKE_ENABLED", "false");
    expect(getIntakeKey()).toBeNull();
  });
});
