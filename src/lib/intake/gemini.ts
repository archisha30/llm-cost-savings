// The one place that talks to Gemini. Server only: it needs the API key.
import { getPrice } from "../pricing/lookup";

/** Google's cheapest Flash model with no shutdown date (checked 2026-12-20). */
const INTAKE_PROVIDER = "Google Gemini";
const INTAKE_MODEL = "gemini-3.5-flash-lite";

/** Room for 10 lines. A longer answer is cut off, fails JSON parsing and is rejected. */
const MAX_OUTPUT_TOKENS = 4096;

const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";

export type LlmRequest = { system: string; user: string; schema: object; signal: AbortSignal };
export type LlmUsage = { inputTokens: number; outputTokens: number };
/** usage is null if the provider didn't report it. */
export type LlmResponse = { text: string; usage: LlmUsage | null };
export type CallLlm = (request: LlmRequest) => Promise<LlmResponse>;

export function usageCostUsd({ inputTokens, outputTokens }: LlmUsage): number {
  const price = getPrice(INTAKE_PROVIDER, INTAKE_MODEL);
  return (inputTokens * price.inputPerMTok + outputTokens * price.outputPerMTok) / 1_000_000;
}

/**
 * The most a call could cost, worked out before making it. A token is at
 * least one byte, so the byte count is always an over-estimate of the input.
 */
export function maxCallCostUsd({ system, user, schema }: Omit<LlmRequest, "signal">): number {
  const bytes = new TextEncoder().encode(system + user + JSON.stringify(schema)).length;
  return usageCostUsd({ inputTokens: bytes, outputTokens: MAX_OUTPUT_TOKENS });
}

type Interaction = {
  status?: string;
  steps?: { type?: string; content?: { type?: string; text?: string }[] }[];
  usage?: {
    total_input_tokens?: number;
    total_output_tokens?: number;
    total_thought_tokens?: number;
  };
};

/** Calls Gemini through its Interactions API. Throws on any HTTP error or unfinished answer. */
export function createGeminiCaller(apiKey: string): CallLlm {
  return async ({ system, user, schema, signal }) => {
    const send = () =>
      fetch(GEMINI_URL, {
        method: "POST",
        signal,
        headers: {
          "Content-Type": "application/json",
          "Api-Revision": "2026-05-20",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          model: INTAKE_MODEL,
          system_instruction: system,
          input: user,
          response_format: { type: "text", mime_type: "application/json", schema },
          generation_config: { thinking_level: "minimal", max_output_tokens: MAX_OUTPUT_TOKENS },
          // By default Google keeps every request for later retrieval. We don't need that.
          store: false,
        }),
      });
    // 503 means Gemini is briefly overloaded, so one more try often works. The
    // caller's timeout covers both tries.
    let response = await send();
    if (response.status === 503) response = await send();
    if (!response.ok) throw new Error(`Gemini returned HTTP ${response.status}`);

    const body = (await response.json()) as Interaction;
    if (body.status !== "completed") throw new Error(`Gemini status: ${body.status}`);

    const text = (body.steps ?? [])
      .filter((step) => step.type === "model_output")
      .flatMap((step) => step.content ?? [])
      .map((part) => (part.type === "text" ? (part.text ?? "") : ""))
      .join("");
    const usage = body.usage;
    return {
      text,
      usage:
        usage?.total_input_tokens === undefined || usage.total_output_tokens === undefined
          ? null
          : {
              inputTokens: usage.total_input_tokens,
              // Thinking tokens are billed at the output price.
              outputTokens: usage.total_output_tokens + (usage.total_thought_tokens ?? 0),
            },
    };
  };
}
