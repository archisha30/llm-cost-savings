"use client";

import { useState, type FormEvent } from "react";
import {
  IntakeOutputSchema,
  MAX_DESCRIPTION_LENGTH,
  type IntakeErrorBody,
  type IntakeLine,
} from "@/lib/intake/schema";
import { FOCUS_RING } from "./line-fields";

// A little longer than the server's own 10-second limit, so its clearer
// message normally arrives first.
const TIMEOUT_MS = 15_000;

const GENERIC_ERROR =
  "We couldn't reach the AI intake. You can still fill in the form by hand.";

type Status =
  | { kind: "idle" | "loading" }
  | { kind: "done" | "error"; message: string };

/** Sends the description and returns the lines, or throws an Error with a message for the user. */
async function requestLines(description: string): Promise<IntakeLine[]> {
  const response = await fetch("/api/intake", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ description }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  }).catch(() => null);

  const body: unknown = await response?.json().catch(() => null);
  if (!response?.ok) {
    throw new Error((body as IntakeErrorBody | null | undefined)?.error?.message ?? GENERIC_ERROR);
  }
  const output = IntakeOutputSchema.safeParse(body);
  if (!output.success) throw new Error(GENERIC_ERROR);
  return output.data.lines;
}

export function IntakeBox({ onFilled }: { onFilled: (lines: IntakeLine[]) => void }) {
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const length = description.trim().length;
  const tooLong = length > MAX_DESCRIPTION_LENGTH;
  const loading = status.kind === "loading";

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (loading) return;
    if (length === 0 || tooLong) {
      setStatus({
        kind: "error",
        message:
          length === 0
            ? "Describe your LLM usage first, or fill in the form by hand."
            : `Shorten the description to ${MAX_DESCRIPTION_LENGTH.toLocaleString("en-US")} characters.`,
      });
      return;
    }

    setStatus({ kind: "loading" });
    try {
      const lines = await requestLines(description);
      onFilled(lines);
      setStatus({
        kind: "done",
        message: `Filled in ${lines.length} ${lines.length === 1 ? "workload" : "workloads"} below. Nothing is calculated yet: check the values first, especially the ones marked inferred.`,
      });
    } catch (error) {
      setStatus({ kind: "error", message: error instanceof Error ? error.message : GENERIC_ERROR });
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
      <label htmlFor="intake-description" className="text-lg font-semibold">
        Describe your LLM usage in plain English
      </label>
      <p id="intake-hint" className="text-sm text-zinc-600 dark:text-zinc-400">
        An AI (Google Gemini) reads this and fills in the form, replacing what is there. Leave out
        anything confidential.
      </p>
      <textarea
        id="intake-description"
        rows={4}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
        aria-describedby="intake-hint intake-count"
        aria-invalid={tooLong}
        className={`w-full rounded-md border border-zinc-500 bg-background px-3 py-2 text-base aria-invalid:border-red-700 dark:aria-invalid:border-red-400 ${FOCUS_RING}`}
      />
      <p
        id="intake-count"
        className={`text-sm ${tooLong ? "text-red-700 dark:text-red-400" : "text-zinc-600 dark:text-zinc-400"}`}
      >
        {length.toLocaleString("en-US")} of {MAX_DESCRIPTION_LENGTH.toLocaleString("en-US")}{" "}
        characters
      </p>
      <button
        type="submit"
        // aria-disabled keeps keyboard focus on the button while it works.
        aria-disabled={loading}
        className={`self-start rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 aria-disabled:opacity-60 ${FOCUS_RING}`}
      >
        {loading ? "Reading your description…" : "Fill in the form"}
      </button>
      <p
        role="status"
        className={status.kind === "error" ? "text-red-700 dark:text-red-400" : undefined}
      >
        {(status.kind === "error" || status.kind === "done") && status.message}
      </p>
    </form>
  );
}
