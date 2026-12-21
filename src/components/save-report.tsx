"use client";

import { useState, type FormEvent } from "react";
import type { WorkloadResult } from "@/lib/engine/optimize";
import { SPEND_BANDS } from "@/lib/reports/schema";
import { formatUsd } from "@/lib/results/format";
import type { WorkloadLine } from "@/lib/types";
import { FOCUS_RING } from "./line-fields";

const CONTROL = `w-full rounded-md border border-zinc-500 bg-background px-3 py-2 text-base ${FOCUS_RING}`;
const BUTTON = `self-start rounded-md px-4 py-2 font-medium aria-disabled:opacity-60 ${FOCUS_RING}`;
const PRIMARY = `${BUTTON} bg-blue-700 text-white hover:bg-blue-800`;
const SECONDARY = `${BUTTON} border border-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800`;

/** Monthly savings above which Meterline is worth talking to, and below which it isn't. */
const HIGH_SAVINGS = 1000;
const LOW_SAVINGS = 50;

/** Posts JSON and returns the answer, or throws an Error with a message for the user. */
async function post<T>(url: string, body: object): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);
  const answer = await response?.json().catch(() => null);
  if (!response?.ok || !answer) {
    throw new Error(answer?.error?.message ?? "That didn't work. Your results are still here, so try again.");
  }
  return answer as T;
}

function offer(monthlySavings: number) {
  if (monthlySavings > HIGH_SAVINGS) {
    return {
      title: "Capture more of this with Meterline",
      text: `You could save ${formatUsd(monthlySavings)} a month. Meterline sells the same models at a committed 20% discount, and its gateway can send easy requests to cheaper models for you.`,
      button: "Email me this report",
    };
  }
  if (monthlySavings < LOW_SAVINGS) {
    return {
      title: "Honestly, there isn't much to save here",
      text: "Your setup costs little or is already efficient, so it probably isn't worth an engineer's afternoon. We can tell you when prices drop for the models you use.",
      button: "Tell me when prices drop for my stack",
    };
  }
  return {
    title: "Keep this report",
    text: "Get the link by email, so you can find it when you make the switch.",
    button: "Email me this report",
  };
}

/** The share link and the email form. Shown only after the results. */
export function SaveReport({ lines, result }: { lines: WorkloadLine[]; result: WorkloadResult }) {
  const [reportId, setReportId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const monthlySavings = result.monthly.savings;
  const { title, text, button } = offer(monthlySavings);
  const link = reportId && `${window.location.origin}/r/${reportId}`;

  /** Saves the report the first time it is needed, then reuses it. */
  async function ensureReport(): Promise<string> {
    if (reportId) return reportId;
    const { id } = await post<{ id: string }>("/api/reports", { lines });
    setReportId(id);
    return id;
  }

  async function run(action: () => Promise<string | null>) {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const done = await action();
      if (done) setMessage({ error: false, text: done });
    } catch (error) {
      setMessage({ error: true, text: error instanceof Error ? error.message : "That didn't work." });
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "");
    void run(async () => {
      const id = await ensureReport();
      const { emailed } = await post<{ emailed: boolean }>("/api/leads", {
        reportId: id,
        email: value("email"),
        company: value("company"),
        role: value("role"),
        spendBand: value("spendBand") || null,
        wantsCall: form.has("wantsCall"),
        priceAlerts: monthlySavings < LOW_SAVINGS,
        website: value("website"),
      });
      return emailed
        ? "Sent. Check your inbox for the link."
        : "Saved, but we couldn't send the email. Use the link below to keep your report.";
    });
  }

  return (
    <section className="flex flex-col gap-6 rounded-lg border border-zinc-300 p-4 sm:p-6 dark:border-zinc-700">
      <div className="flex flex-col gap-3">
        <h3 className="text-lg font-semibold">Share this result</h3>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          This makes a public page. Anyone with the link sees the models, volumes and savings, never
          your email or company.
        </p>
        {link ? (
          <div className="flex flex-wrap items-center gap-3">
            <a href={link} className={`break-all underline underline-offset-2 ${FOCUS_RING}`}>
              {link}
            </a>
            <button
              type="button"
              className={SECONDARY}
              onClick={() =>
                navigator.clipboard.writeText(link).then(
                  () => setCopied(true),
                  () => setMessage({ error: true, text: "Copying was blocked. Select the link instead." }),
                )
              }
            >
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
        ) : (
          <button
            type="button"
            aria-disabled={busy}
            className={SECONDARY}
            onClick={() =>
              run(async () => {
                await ensureReport();
                return "Your link is ready.";
              })
            }
          >
            Create a share link
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p>{text}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Email
            <input name="email" type="email" required maxLength={254} autoComplete="email" className={CONTROL} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Company (optional)
            <input name="company" maxLength={100} autoComplete="organization" className={CONTROL} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Role (optional)
            <input name="role" maxLength={100} autoComplete="organization-title" className={CONTROL} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Monthly LLM spend (optional)
            <select name="spendBand" className={CONTROL}>
              <option value="">Prefer not to say</option>
              {SPEND_BANDS.map((band) => (
                <option key={band}>{band}</option>
              ))}
            </select>
          </label>
        </div>
        {/* A trap for bots: hidden from people, screen readers and the Tab key. */}
        <div aria-hidden="true" className="hidden">
          <input name="website" tabIndex={-1} autoComplete="off" />
        </div>
        {monthlySavings > HIGH_SAVINGS && (
          <label className="flex items-center gap-2">
            <input name="wantsCall" type="checkbox" className={`size-4 ${FOCUS_RING}`} />
            I&apos;d like a call with Meterline about this
          </label>
        )}
        <button type="submit" aria-disabled={busy} className={PRIMARY}>
          {busy ? "Working…" : button}
        </button>
      </form>
      <p role="status" className={message?.error ? "text-red-700 dark:text-red-400" : undefined}>
        {message?.text}
      </p>
    </section>
  );
}
