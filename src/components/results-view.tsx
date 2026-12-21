import type { LineResult, ModelOption, WorkloadResult } from "@/lib/engine/optimize";
import { formatUsd, headline, leversWithSavings, savingsPercent } from "@/lib/results/format";
import type { WorkloadLine } from "@/lib/types";
import { FOCUS_RING, TASK_LABELS } from "./line-fields";

const REPO_FILES = "https://github.com/archisha30/llm-cost-savings/blob/main";
const LINK = `underline underline-offset-2 ${FOCUS_RING}`;
const MUTED = "text-sm text-zinc-600 dark:text-zinc-400";

const TIER_LABELS: Record<ModelOption["tier"], string> = {
  frontier: "Frontier",
  good_enough: "Good enough",
  cheapest_that_works: "Cheapest that works",
  not_suitable: "Not suitable",
};

/** The full result. `lines` are the submitted workloads, in the same order as `result.lines`. */
export function ResultsView({ lines, result }: { lines: WorkloadLine[]; result: WorkloadResult }) {
  return (
    <div className="flex flex-col gap-8">
      <Summary result={result} />
      <LeverBreakdown result={result} />
      <section className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold">By workload</h3>
        {result.lines.map((lineResult, index) => (
          <LineCard key={index} number={index + 1} line={lines[index]} result={lineResult} />
        ))}
      </section>
      <p className={MUTED}>
        These are estimates based on published prices, not a quote. See{" "}
        <a href={`${REPO_FILES}/PRICING_SOURCES.md`} className={LINK}>
          where the prices come from
        </a>{" "}
        and{" "}
        <a href={`${REPO_FILES}/MODEL_TIERS.md`} className={LINK}>
          how we rate each model
        </a>
        .
      </p>
    </div>
  );
}

function Summary({ result: { monthly, annual } }: { result: WorkloadResult }) {
  const figures = [
    ["Cost today", `${formatUsd(monthly.baselineCost)} a month`],
    ["Cost after", `${formatUsd(monthly.finalCost)} a month`],
    ["Annual savings", formatUsd(annual.savings)],
  ];
  return (
    <div className="rounded-lg border border-zinc-300 p-4 sm:p-6 dark:border-zinc-700">
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{headline(monthly)}</h2>
      <dl className="mt-4 grid gap-4 sm:grid-cols-3">
        {figures.map(([label, value]) => (
          <div key={label}>
            <dt className={MUTED}>{label}</dt>
            <dd className="text-lg font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function LeverBreakdown({ result: { monthly } }: { result: WorkloadResult }) {
  const levers = leversWithSavings(monthly.leverSavings);
  if (levers.length === 0) return null;
  return (
    <section>
      <h3 className="text-lg font-semibold">Where the savings come from</h3>
      <p className={MUTED}>Per month. Each step is applied to what the one before it left.</p>
      <ul className="mt-3 flex flex-col gap-3">
        {levers.map(({ lever, label, amount }) => (
          <li key={lever}>
            <div className="flex justify-between gap-4">
              <span>{label}</span>
              <span className="font-semibold tabular-nums">{formatUsd(amount)}</span>
            </div>
            {/* The dollar amount above says the same thing, so screen readers skip the bar. */}
            <div aria-hidden="true" className="mt-1 h-2 rounded bg-zinc-200 dark:bg-zinc-800">
              <div
                className="h-2 min-w-1 rounded bg-blue-700 dark:bg-blue-400"
                style={{ width: `${(amount / monthly.savings) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function LineCard({
  number,
  line,
  result,
}: {
  number: number;
  line: WorkloadLine;
  result: LineResult;
}) {
  const { baselineCost, finalCost, recommendedModel, warning } = result;
  const keepsModel =
    recommendedModel.provider === line.provider && recommendedModel.model === line.model;
  const percent = savingsPercent(baselineCost, finalCost);

  return (
    <article className="flex flex-col gap-3 rounded-lg border border-zinc-300 p-4 sm:p-6 dark:border-zinc-700">
      <h4 className="font-semibold">
        Workload {number}: {TASK_LABELS[line.taskType]}
      </h4>
      <p>
        {keepsModel ? (
          <>
            Keep <strong>{line.model}</strong> ({line.provider})
          </>
        ) : (
          <>
            {line.model} ({line.provider}) <Arrow /> <strong>{recommendedModel.model}</strong> (
            {recommendedModel.provider})
          </>
        )}{" "}
        {result.switchesProvider && (
          <span className="ml-1 inline-block rounded bg-amber-200 px-1.5 py-0.5 text-xs font-semibold text-amber-950">
            Different provider
          </span>
        )}
      </p>
      <p className="tabular-nums">
        {formatUsd(baselineCost)} <Arrow /> <strong>{formatUsd(finalCost)}</strong> a month
        {baselineCost > finalCost && (
          <>
            , saving <strong>{formatUsd(baselineCost - finalCost)}</strong> ({percent})
          </>
        )}
      </p>
      <p>{result.oneSentenceReason}</p>
      {warning && (
        <p className="rounded-md bg-amber-100 p-3 text-amber-950">
          <strong>Before you switch:</strong> {warning}.
        </p>
      )}
      {result.top3Options.length > 0 && (
        <OptionsTable options={result.top3Options} workloadNumber={number} />
      )}
    </article>
  );
}

function OptionsTable({
  options,
  workloadNumber,
}: {
  options: ModelOption[];
  workloadNumber: number;
}) {
  const titleId = `options-title-${workloadNumber}`;
  const noteId = `options-note-${workloadNumber}`;
  return (
    <div className="text-sm">
      <h5 id={titleId} className="font-semibold">
        Cheapest models that meet your quality bar
      </h5>
      <p id={noteId} className="text-zinc-600 dark:text-zinc-400">
        Costs are list price, before caching, batch, routing or commitment.
      </p>
      {/* On a phone the table scrolls inside this box, so the page doesn't.
          tabIndex lets keyboard users scroll it too. */}
      <div
        role="region"
        aria-label={`Model options for workload ${workloadNumber}`}
        tabIndex={0}
        className={`mt-2 overflow-x-auto ${FOCUS_RING}`}
      >
        <table
          aria-labelledby={titleId}
          aria-describedby={noteId}
          className="w-full min-w-[36rem] text-left"
        >
          <thead>
            <tr className="border-b border-zinc-300 dark:border-zinc-700">
              {["Model", "Provider", "Monthly cost", "Tier", "Trade-off"].map((name) => (
                <th key={name} scope="col" className="py-2 pr-4 font-semibold">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {options.map((option) => (
              <tr
                key={`${option.provider} ${option.model}`}
                className="border-b border-zinc-200 align-top last:border-0 dark:border-zinc-800"
              >
                <th scope="row" className="py-2 pr-4 font-medium">
                  {option.model}
                </th>
                <td className="py-2 pr-4">{option.provider}</td>
                <td className="py-2 pr-4 tabular-nums">{formatUsd(option.monthlyCost)}</td>
                <td className="py-2 pr-4">{TIER_LABELS[option.tier]}</td>
                <td className="py-2">{option.tradeOff}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** An arrow on screen, the word "to" for screen readers. */
function Arrow() {
  return (
    <>
      <span aria-hidden="true">→</span>
      <span className="sr-only">to</span>
    </>
  );
}
