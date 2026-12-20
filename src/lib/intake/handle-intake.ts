// The logic behind POST /api/intake. Everything it depends on is passed in,
// so tests can run it without a network, an API key or a clock.
import { maxCallCostUsd, usageCostUsd, type CallLlm } from "./gemini";
import type { IntakeLimits } from "./limits";
import { INTAKE_SYSTEM_PROMPT } from "./prompt";
import {
  INTAKE_JSON_SCHEMA,
  IntakeOutputSchema,
  IntakeRequestSchema,
  MAX_DESCRIPTION_LENGTH,
  type IntakeErrorBody,
  type IntakeErrorCode,
} from "./schema";

const TIMEOUT_MS = 10_000;

const MANUAL = "You can still fill in the form by hand.";

const ERRORS: Record<IntakeErrorCode, { status: number; message: string }> = {
  intake_off: { status: 503, message: "AI intake is off" },
  bad_request: {
    status: 400,
    message: `Send a description of 1 to ${MAX_DESCRIPTION_LENGTH.toLocaleString("en-US")} characters.`,
  },
  rate_limited: {
    status: 429,
    message: `You've used the AI intake 5 times in the last hour. Try again later. ${MANUAL}`,
  },
  budget_reached: {
    status: 503,
    message: `The AI intake has reached its budget for today. ${MANUAL}`,
  },
  timeout: { status: 504, message: `The AI took too long to answer. ${MANUAL}` },
  llm_failed: { status: 502, message: `The AI service didn't respond properly. ${MANUAL}` },
  bad_output: {
    status: 502,
    message: `The AI's answer didn't pass our checks, so we didn't use any of it. ${MANUAL}`,
  },
  no_workload: {
    status: 422,
    message: `We couldn't find an LLM workload in that text. Try saying what you use a model for and how often. ${MANUAL}`,
  },
};

function fail(code: IntakeErrorCode): Response {
  const { status, message } = ERRORS[code];
  const body: IntakeErrorBody = { error: { code, message } };
  return Response.json(body, { status });
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export type IntakeDeps = {
  /** null when the intake is switched off. */
  callLlm: CallLlm | null;
  limits: IntakeLimits;
};

/**
 * Checks run cheapest first, and the LLM is only called once they all pass.
 * Every failure returns an error and no lines, never part of an answer.
 */
export async function handleIntake(
  request: Request,
  { callLlm, limits }: IntakeDeps,
): Promise<Response> {
  if (!callLlm) return fail("intake_off");

  const input = IntakeRequestSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return fail("bad_request");

  // On Vercel this header is set by the platform, so a caller can't fake it.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!(await limits.allowRequest(ip))) return fail("rate_limited");

  const prompt = {
    system: INTAKE_SYSTEM_PROMPT,
    user: input.data.description,
    schema: INTAKE_JSON_SCHEMA,
  };
  const reserved = maxCallCostUsd(prompt);
  if (!(await limits.reserveSpend(reserved))) return fail("budget_reached");

  let text: string;
  try {
    const answer = await callLlm({ ...prompt, signal: AbortSignal.timeout(TIMEOUT_MS) });
    text = answer.text;
    if (answer.usage) await limits.settleSpend(reserved, usageCostUsd(answer.usage));
  } catch (error) {
    // The reservation stays: a call that failed or timed out may still be billed.
    console.error("Intake LLM call failed:", error);
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return fail(timedOut ? "timeout" : "llm_failed");
  }

  const output = IntakeOutputSchema.safeParse(parseJson(text));
  if (!output.success) return fail("bad_output");
  if (output.data.lines.length === 0) return fail("no_workload");
  return Response.json(output.data);
}
