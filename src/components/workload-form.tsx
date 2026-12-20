"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { optimizeWorkload, type WorkloadResult } from "@/lib/engine/optimize";
import {
  emptyLine,
  FIELD_ORDER,
  fromIntake,
  loadLines,
  saveLines,
  validateLine,
  type FieldErrors,
  type FormLine,
} from "@/lib/form/workload-form";
import type { IntakeLine } from "@/lib/intake/schema";
import type { WorkloadLine } from "@/lib/types";
import { IntakeBox } from "./intake-box";
import { fieldId, FOCUS_RING, LineFields } from "./line-fields";

const SECONDARY_BUTTON = `rounded-md border border-zinc-500 px-4 py-2 font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 ${FOCUS_RING}`;
const PRIMARY_BUTTON = `rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-60 ${FOCUS_RING}`;

const subscribeToNothing = () => () => {};

/**
 * The saved form lives in localStorage, which the server can't read. So the
 * server (and the first browser render) shows a placeholder, and the real form
 * mounts in the browser with the saved lines already in it.
 */
export function WorkloadForm({ intakeEnabled }: { intakeEnabled: boolean }) {
  const inBrowser = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  return inBrowser ? <Form intakeEnabled={intakeEnabled} /> : <p>Loading the form…</p>;
}

/** key is only for React and element ids: it stays the same when other lines are removed. */
type KeyedLine = { key: number; line: FormLine };

function Form({ intakeEnabled }: { intakeEnabled: boolean }) {
  const [lines, setLines] = useState<KeyedLine[]>(() =>
    loadLines().map((line, key) => ({ key, line })),
  );
  const nextKey = useRef(lines.length);
  const [errors, setErrors] = useState<Record<number, FieldErrors>>({});
  const [result, setResult] = useState<WorkloadResult | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);

  useEffect(() => saveLines(lines.map((l) => l.line)), [lines]);

  function changeLine(key: number, change: Partial<FormLine>) {
    setLines((all) =>
      all.map((l) => {
        if (l.key !== key) return l;
        // Once the user changes a value it is theirs, so it loses its badge.
        const inferred = l.line.inferred.filter((field) => !(field in change));
        return { key, line: { ...l.line, ...change, inferred } };
      }),
    );
    setErrors((all) => {
      const remaining = { ...all[key] };
      for (const field of Object.keys(change)) delete remaining[field as keyof FieldErrors];
      return { ...all, [key]: remaining };
    });
    // An old result would no longer match what is in the form.
    setResult(null);
  }

  function addLine() {
    const key = nextKey.current++;
    setLines((all) => [...all, { key, line: emptyLine() }]);
    setResult(null);
  }

  /** Replaces the form with the AI's lines. Nothing is calculated until the user submits. */
  function fillFromIntake(intakeLines: IntakeLine[]) {
    const filled = intakeLines.map((l) => ({ key: nextKey.current++, line: fromIntake(l) }));
    setLines(filled);
    setErrors({});
    setResult(null);
  }

  function removeLine(key: number) {
    setLines((all) => all.filter((l) => l.key !== key));
    setResult(null);
    // The button that had focus is gone, so move focus somewhere useful.
    addButton.current?.focus();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const valid: WorkloadLine[] = [];
    const found: Record<number, FieldErrors> = {};
    for (const { key, line } of lines) {
      const checked = validateLine(line);
      if (checked.ok) valid.push(checked.line);
      else found[key] = checked.errors;
    }
    setErrors(found);

    const firstBadLine = lines.find((l) => found[l.key]);
    if (firstBadLine) {
      setResult(null);
      // Take keyboard and screen-reader users to the first problem.
      const firstBadField = FIELD_ORDER.find((f) => found[firstBadLine.key][f]);
      if (firstBadField) {
        document.getElementById(fieldId(firstBadLine.key, firstBadField))?.focus();
      }
      return;
    }
    setResult(optimizeWorkload(valid));
  }

  const inferredCount = lines.reduce((count, l) => count + l.line.inferred.length, 0);
  const hasErrors = Object.values(errors).some((e) => Object.keys(e).length > 0);

  return (
    <div className="flex flex-col gap-8">
      {intakeEnabled && <IntakeBox onFilled={fillFromIntake} />}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        {lines.map(({ key, line }, index) => (
          <fieldset
            key={key}
            className="rounded-lg border border-zinc-300 p-4 sm:p-6 dark:border-zinc-700"
          >
            <legend className="px-2 text-lg font-semibold">Workload {index + 1}</legend>
            <LineFields
              lineKey={key}
              line={line}
              errors={errors[key] ?? {}}
              onChange={(change) => changeLine(key, change)}
            />
            {lines.length > 1 && (
              <button
                type="button"
                onClick={() => removeLine(key)}
                className={`mt-4 ${SECONDARY_BUTTON}`}
              >
                Remove workload {index + 1}
              </button>
            )}
          </fieldset>
        ))}

        <p role="alert" className="text-red-700 dark:text-red-400">
          {hasErrors && "Some fields need fixing before we can calculate."}
        </p>

        {inferredCount > 0 && (
          <p className="rounded-md bg-amber-100 p-3 text-amber-950">
            {inferredCount} {inferredCount === 1 ? "value is" : "values are"} marked{" "}
            <strong>inferred</strong>: the AI guessed {inferredCount === 1 ? "it" : "them"}. Check
            and correct {inferredCount === 1 ? "it" : "them"} before you calculate.
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button type="button" ref={addButton} onClick={addLine} className={SECONDARY_BUTTON}>
            Add a workload
          </button>
          <button type="submit" className={PRIMARY_BUTTON}>
            Calculate savings
          </button>
        </div>
      </form>

      <section aria-live="polite" aria-label="Result">
        {result && (
          <>
            <h2 className="mb-2 text-lg font-semibold">Result</h2>
            <pre
              tabIndex={0}
              className={`max-h-[32rem] overflow-auto rounded-lg bg-zinc-100 p-4 text-sm dark:bg-zinc-900 ${FOCUS_RING}`}
            >
              {JSON.stringify(result, null, 2)}
            </pre>
          </>
        )}
      </section>
    </div>
  );
}
