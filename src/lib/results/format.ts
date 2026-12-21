// How results are worded and rounded for display. No React here, so it can be
// unit-tested. All the money maths happens in the engine, not here.
import type { LeverSavings, Totals } from "../engine/optimize";

/** Dollars with cents, such as $1,120.00. */
export const formatUsd = (amount: number) =>
  amount.toLocaleString("en-US", { style: "currency", currency: "USD" });

/**
 * The saving as a whole percentage of the old cost, or null when there is no
 * old cost to compare with. Never rounds a real saving to 0%, or to 100% while
 * there is still something to pay.
 */
export function savingsPercent(baselineCost: number, finalCost: number): string | null {
  if (baselineCost <= 0) return null;
  const percent = ((baselineCost - finalCost) / baselineCost) * 100;
  if (percent > 0 && percent < 1) return "less than 1%";
  if (percent > 99 && percent < 100) return "over 99%";
  return `${Math.round(percent)}%`;
}

/** The one-line summary shown at the top and read out by screen readers. */
export function headline({ baselineCost, finalCost, savings }: Totals): string {
  if (baselineCost === 0) return "This comes to $0.00 a month today, so there is nothing to save";
  if (savings <= 0) return "You're already on the cheapest setup we'd recommend";
  return `Save ${formatUsd(savings)} a month (${savingsPercent(baselineCost, finalCost)})`;
}

const LEVER_LABELS: [keyof LeverSavings, string][] = [
  ["downgrade", "Cheaper model"],
  ["caching", "Prompt caching"],
  ["batch", "Batch processing"],
  ["routing", "Routing easy requests to a smaller model"],
  ["commitment", "Meterline commitment discount"],
];

/** The levers that saved something, in the order the engine applies them. */
export function leversWithSavings(savings: LeverSavings) {
  return LEVER_LABELS.map(([lever, label]) => ({ lever, label, amount: savings[lever] })).filter(
    ({ amount }) => amount > 0,
  );
}
