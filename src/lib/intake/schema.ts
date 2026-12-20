// What goes in and out of the plain-English intake. Shared by the server and
// the browser, so nothing secret belongs here.
import { z } from "zod";
import { PRICES } from "../pricing/prices";
import { QUALITY_REQUIREMENTS, TASK_TYPES, WorkloadLineSchema } from "../types";

export const MAX_DESCRIPTION_LENGTH = 1000;
export const MAX_INTAKE_LINES = 10;

export const IntakeRequestSchema = z.object({
  description: z.string().trim().min(1).max(MAX_DESCRIPTION_LENGTH),
});

/** "stated" = the user wrote it. "inferred" = the model filled it in. */
const SourceSchema = z.enum(["stated", "inferred"]);

const SourcesSchema = z.strictObject({
  provider: SourceSchema,
  model: SourceSchema,
  requestsPerMonth: SourceSchema,
  avgInputTokens: SourceSchema,
  avgOutputTokens: SourceSchema,
  taskType: SourceSchema,
  qualityRequirement: SourceSchema,
  cachedPrefixShare: SourceSchema,
  batchableShare: SourceSchema,
} satisfies Record<keyof typeof WorkloadLineSchema.shape, typeof SourceSchema>);

export const IntakeLineSchema = z.strictObject({
  line: z
    .strictObject(WorkloadLineSchema.shape)
    .refine((l) => PRICES.some((p) => p.provider === l.provider && p.model === l.model), {
      message: "Model is not in the pricing table for that provider",
    }),
  sources: SourcesSchema,
});

/** The only shape we accept from the LLM. An empty list means "no workload found". */
export const IntakeOutputSchema = z.strictObject({
  lines: z.array(IntakeLineSchema).max(MAX_INTAKE_LINES),
});

export type IntakeLine = z.infer<typeof IntakeLineSchema>;
export type IntakeOutput = z.infer<typeof IntakeOutputSchema>;

const source = { type: "string", enum: SourceSchema.options };
const object = (properties: Record<string, object>) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});

/**
 * The same shape as JSON Schema, sent to Gemini so it can only answer in this
 * form. Number ranges and the line limit are left out on purpose: Google's
 * docs say bounds can make a schema too complex, and to check them in code.
 * IntakeOutputSchema does that check on every answer.
 */
export const INTAKE_JSON_SCHEMA = object({
  lines: {
    type: "array",
    items: object({
      line: object({
        provider: { type: "string", enum: [...new Set(PRICES.map((p) => p.provider))] },
        model: { type: "string", enum: PRICES.map((p) => p.model) },
        requestsPerMonth: { type: "integer", description: "Requests per month, 0 or more" },
        avgInputTokens: { type: "integer", description: "Input tokens per request, 0 or more" },
        avgOutputTokens: { type: "integer", description: "Output tokens per request, 0 or more" },
        taskType: { type: "string", enum: TASK_TYPES },
        qualityRequirement: { type: "string", enum: QUALITY_REQUIREMENTS },
        cachedPrefixShare: { type: "number", description: "0 to 1" },
        batchableShare: { type: "number", description: "0 to 1" },
      }),
      sources: object(
        Object.fromEntries(Object.keys(SourcesSchema.shape).map((field) => [field, source])),
      ),
    }),
  },
});

export const INTAKE_ERROR_CODES = [
  "intake_off",
  "bad_request",
  "rate_limited",
  "budget_reached",
  "timeout",
  "llm_failed",
  "bad_output",
  "no_workload",
] as const;

export type IntakeErrorCode = (typeof INTAKE_ERROR_CODES)[number];
export type IntakeErrorBody = { error: { code: IntakeErrorCode; message: string } };
