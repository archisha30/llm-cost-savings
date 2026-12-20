// The form's own state and how it turns into WorkloadLines. No React here, so
// it can be unit-tested.
import type { IntakeLine } from "../intake/schema";
import { PRICES } from "../pricing/prices";
import {
  QUALITY_REQUIREMENTS,
  TASK_TYPES,
  WorkloadLineSchema,
  type QualityRequirement,
  type TaskType,
  type WorkloadLine,
} from "../types";

/**
 * One line as the user is typing it. Number inputs are kept as text so a
 * half-typed or empty value is never turned into 0 behind the user's back;
 * the sliders are whole percentages.
 */
export type FormLine = {
  provider: string;
  model: string;
  requestsPerMonth: string;
  avgInputTokens: string;
  avgOutputTokens: string;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  cachedPrefixShare: number;
  batchableShare: number;
  /** Fields the AI intake guessed and the user hasn't changed yet. */
  inferred: FieldName[];
};

export type FieldName = keyof WorkloadLine;
export type FieldErrors = Partial<Record<FieldName, string>>;

/** Order the fields appear in, used to focus the first one with an error. */
export const FIELD_ORDER: readonly FieldName[] = [
  "provider",
  "model",
  "taskType",
  "qualityRequirement",
  "requestsPerMonth",
  "avgInputTokens",
  "avgOutputTokens",
  "cachedPrefixShare",
  "batchableShare",
];

export const PROVIDERS = [...new Set(PRICES.map((p) => p.provider))];

export const modelsFor = (provider: string) =>
  PRICES.filter((p) => p.provider === provider).map((p) => p.model);

export function emptyLine(): FormLine {
  return {
    provider: "",
    model: "",
    requestsPerMonth: "",
    avgInputTokens: "",
    avgOutputTokens: "",
    taskType: "chat",
    qualityRequirement: "good_enough",
    cachedPrefixShare: 0,
    batchableShare: 0,
    inferred: [],
  };
}

/** Turns a checked AI intake line into a form line, remembering what was inferred. */
export function fromIntake({ line, sources }: IntakeLine): FormLine {
  return {
    ...line,
    requestsPerMonth: String(line.requestsPerMonth),
    avgInputTokens: String(line.avgInputTokens),
    avgOutputTokens: String(line.avgOutputTokens),
    cachedPrefixShare: Math.round(line.cachedPrefixShare * 100),
    batchableShare: Math.round(line.batchableShare * 100),
    inferred: FIELD_ORDER.filter((field) => sources[field] === "inferred"),
  };
}

const ERROR_MESSAGES: Record<FieldName, string> = {
  provider: "Choose a provider.",
  model: "Choose a model.",
  taskType: "Choose a task type.",
  qualityRequirement: "Choose a quality requirement.",
  requestsPerMonth: "Enter a whole number, 0 or more.",
  avgInputTokens: "Enter a whole number, 0 or more.",
  avgOutputTokens: "Enter a whole number, 0 or more.",
  cachedPrefixShare: "Choose a share from 0% to 100%.",
  batchableShare: "Choose a share from 0% to 100%.",
};

// Number("") is 0, so an empty box has to become undefined for Zod to reject it.
const toNumber = (text: string) => (text.trim() === "" ? undefined : Number(text));

/** Checks one form line with WorkloadLineSchema. */
export function validateLine(
  line: FormLine,
): { ok: true; line: WorkloadLine } | { ok: false; errors: FieldErrors } {
  const result = WorkloadLineSchema.safeParse({
    ...line,
    requestsPerMonth: toNumber(line.requestsPerMonth),
    avgInputTokens: toNumber(line.avgInputTokens),
    avgOutputTokens: toNumber(line.avgOutputTokens),
    cachedPrefixShare: line.cachedPrefixShare / 100,
    batchableShare: line.batchableShare / 100,
  });
  if (result.success) return { ok: true, line: result.data };

  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as FieldName;
    errors[field] = ERROR_MESSAGES[field];
  }
  return { ok: false, errors };
}

const STORAGE_KEY = "rightsize.workload.v1";

const isPercent = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 100;

/**
 * Turns saved data back into form lines. Saved data may be from an older
 * version or edited by hand, so anything unexpected falls back to the empty
 * value for that field, and a model we no longer price is cleared.
 */
export function restoreLines(saved: unknown): FormLine[] {
  if (!Array.isArray(saved)) return [emptyLine()];
  const lines = saved
    .filter((raw) => typeof raw === "object" && raw !== null)
    .map((raw: Record<string, unknown>): FormLine => {
      const blank = emptyLine();
      const text = (v: unknown) => (typeof v === "string" ? v : "");
      const provider = PROVIDERS.find((p) => p === raw.provider) ?? "";
      return {
        provider,
        model: modelsFor(provider).find((m) => m === raw.model) ?? "",
        requestsPerMonth: text(raw.requestsPerMonth),
        avgInputTokens: text(raw.avgInputTokens),
        avgOutputTokens: text(raw.avgOutputTokens),
        taskType: TASK_TYPES.find((t) => t === raw.taskType) ?? blank.taskType,
        qualityRequirement:
          QUALITY_REQUIREMENTS.find((q) => q === raw.qualityRequirement) ??
          blank.qualityRequirement,
        cachedPrefixShare: isPercent(raw.cachedPrefixShare) ? raw.cachedPrefixShare : 0,
        batchableShare: isPercent(raw.batchableShare) ? raw.batchableShare : 0,
        inferred: FIELD_ORDER.filter(
          (field) => Array.isArray(raw.inferred) && raw.inferred.includes(field),
        ),
      };
    });
  return lines.length > 0 ? lines : [emptyLine()];
}

/** Reads the saved form. Any failure (storage blocked, bad JSON) means an empty form. */
export function loadLines(): FormLine[] {
  try {
    return restoreLines(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null"));
  } catch {
    return [emptyLine()];
  }
}

/** Saves the form. If storage is blocked or full, the form still works unsaved. */
export function saveLines(lines: FormLine[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Nothing useful to do: losing persistence must not break the form.
  }
}
