import type { ReactNode } from "react";
import {
  modelsFor,
  PROVIDERS,
  type FieldErrors,
  type FieldName,
  type FormLine,
} from "@/lib/form/workload-form";
import { QUALITY_REQUIREMENTS, TASK_TYPES } from "@/lib/types";

export const TASK_LABELS: Record<(typeof TASK_TYPES)[number], string> = {
  chat: "Chat",
  classification_extraction: "Classification or extraction",
  summarisation: "Summarisation",
  code_generation: "Code generation",
  rag_qa: "Q&A over documents (RAG)",
  agentic: "Agentic (multi-step, uses tools)",
};

const QUALITY_LABELS: Record<(typeof QUALITY_REQUIREMENTS)[number], string> = {
  frontier: "Frontier: needs the best",
  good_enough: "Good enough",
  cheapest: "Cheapest that works",
};

export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400";

const CONTROL = `w-full rounded-md border border-zinc-500 bg-background px-3 py-2 text-base aria-invalid:border-red-700 dark:aria-invalid:border-red-400 disabled:opacity-60 ${FOCUS_RING}`;

export const fieldId = (lineKey: number, field: FieldName) => `line-${lineKey}-${field}`;

type ControlProps = {
  id: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
};

/** A label, an optional hint, the control, and its error message, wired together for screen readers. */
function Field({
  id,
  label,
  hint,
  error,
  inferred,
  children,
}: {
  id: string;
  label: ReactNode;
  hint?: string;
  error?: string;
  inferred: boolean;
  children: (control: ControlProps) => ReactNode;
}) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ");
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {inferred && (
          <span className="ml-2 rounded bg-amber-200 px-1.5 py-0.5 text-xs font-semibold text-amber-950">
            inferred
          </span>
        )}
      </label>
      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby": describedBy || undefined,
      })}
      {hint && (
        <p id={hintId} className="text-sm text-zinc-600 dark:text-zinc-400">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

/** The inputs for one workload line. */
export function LineFields({
  lineKey,
  line,
  errors,
  onChange,
}: {
  lineKey: number;
  line: FormLine;
  errors: FieldErrors;
  onChange: (change: Partial<FormLine>) => void;
}) {
  const field = (name: FieldName, label: string, hint?: string) => ({
    id: fieldId(lineKey, name),
    label,
    hint,
    error: errors[name],
    inferred: line.inferred.includes(name),
  });

  const numberField = (
    name: "requestsPerMonth" | "avgInputTokens" | "avgOutputTokens",
    label: string,
  ) => (
    <Field {...field(name, label)}>
      {(control) => (
        <input
          {...control}
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          value={line[name]}
          onChange={(e) => onChange({ [name]: e.target.value })}
          className={CONTROL}
        />
      )}
    </Field>
  );

  const shareField = (
    name: "cachedPrefixShare" | "batchableShare",
    label: string,
    hint: string,
  ) => (
    <Field {...field(name, `${label}: ${line[name]}%`, hint)}>
      {(control) => (
        <input
          {...control}
          type="range"
          min={0}
          max={100}
          step={1}
          value={line[name]}
          aria-valuetext={`${line[name]}%`}
          onChange={(e) => onChange({ [name]: Number(e.target.value) })}
          className={`h-8 w-full accent-blue-700 dark:accent-blue-400 ${FOCUS_RING}`}
        />
      )}
    </Field>
  );

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field {...field("provider", "Provider")}>
        {(control) => (
          <select
            {...control}
            value={line.provider}
            // A model belongs to one provider, so changing provider clears it.
            onChange={(e) => onChange({ provider: e.target.value, model: "" })}
            className={CONTROL}
          >
            <option value="">Choose a provider</option>
            {PROVIDERS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field {...field("model", "Model")}>
        {(control) => (
          <select
            {...control}
            value={line.model}
            disabled={line.provider === ""}
            onChange={(e) => onChange({ model: e.target.value })}
            className={CONTROL}
          >
            <option value="">
              {line.provider === "" ? "Choose a provider first" : "Choose a model"}
            </option>
            {modelsFor(line.provider).map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field {...field("taskType", "Task type")}>
        {(control) => (
          <select
            {...control}
            value={line.taskType}
            onChange={(e) => onChange({ taskType: e.target.value as FormLine["taskType"] })}
            className={CONTROL}
          >
            {TASK_TYPES.map((t) => (
              <option key={t} value={t}>
                {TASK_LABELS[t]}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field {...field("qualityRequirement", "Quality requirement")}>
        {(control) => (
          <select
            {...control}
            value={line.qualityRequirement}
            onChange={(e) =>
              onChange({ qualityRequirement: e.target.value as FormLine["qualityRequirement"] })
            }
            className={CONTROL}
          >
            {QUALITY_REQUIREMENTS.map((q) => (
              <option key={q} value={q}>
                {QUALITY_LABELS[q]}
              </option>
            ))}
          </select>
        )}
      </Field>

      {numberField("requestsPerMonth", "Requests per month")}
      {numberField("avgInputTokens", "Average input tokens per request")}
      {numberField("avgOutputTokens", "Average output tokens per request")}

      <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2">
        {shareField(
          "cachedPrefixShare",
          "Cached prefix",
          "How much of the input is the same every time, such as a long system prompt.",
        )}
        {shareField(
          "batchableShare",
          "Batchable",
          "How many requests can wait up to 24 hours for an answer, such as nightly jobs.",
        )}
      </div>
    </div>
  );
}
