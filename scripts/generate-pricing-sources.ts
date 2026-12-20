// Writes PRICING_SOURCES.md from src/lib/pricing/prices.ts so the doc never
// drifts from the data. Run with: npm run pricing:sources
import { writeFileSync } from "node:fs";
import { PRICES, UNPRICED } from "../src/lib/pricing/prices";
import type { ModelPrice } from "../src/lib/pricing/types";

const usd = (n: number) => `$${n}`;
const stamp = (p: ModelPrice) => `— ${p.sourceUrl} — checked ${p.checkedOn}`;

function cachingLine(p: ModelPrice): string {
  if (p.cacheReadPerMTok === null) {
    return `- Prompt caching (${p.model}): none listed ${stamp(p)}`;
  }
  const write = p.cacheWritePerMTok === null ? "not listed separately" : usd(p.cacheWritePerMTok);
  return `- Prompt caching (${p.model}): write ${write} / read ${usd(p.cacheReadPerMTok)} per 1M tokens ${stamp(p)}`;
}

function batchLine(p: ModelPrice): string {
  const value =
    p.batchDiscount === null ? "none listed" : `${p.batchDiscount * 100}% off input and output`;
  // Stacking only matters for a model that has both discounts.
  const stacking =
    p.batchDiscount === null || p.cacheReadPerMTok === null
      ? ""
      : p.batchStacksWithCache
        ? ", stacks with caching"
        : ", not stacked with caching";
  return `- Batch (${p.model}): ${value}${stacking} ${stamp(p)}`;
}

const providers = [...new Set(PRICES.map((p) => p.provider))];

const sections = providers.map((provider) => {
  const rows = PRICES.filter((p) => p.provider === provider);
  const lines = [`## ${provider}`];
  for (const p of rows) {
    lines.push(
      `- ${p.model} (${p.tier}): input ${usd(p.inputPerMTok)} / output ${usd(p.outputPerMTok)} per 1M tokens ${stamp(p)}`,
    );
    if (p.notes) lines.push(`  - Note: ${p.notes}`);
  }
  rows.forEach((p) => lines.push(cachingLine(p)));
  rows.forEach((p) => lines.push(batchLine(p)));
  return lines.join("\n");
});

const unpriced = UNPRICED.map((u) =>
  [`## ${u.provider}`, `- Not priced: ${u.reason}`, ...u.urls.map((url) => `- Checked: ${url}`)].join(
    "\n",
  ),
);

const doc = [
  "# Pricing Sources",
  "",
  "Generated from `src/lib/pricing/prices.ts` by `npm run pricing:sources`. Do not edit by hand.",
  "All prices are USD per 1M tokens, copied from each provider's official pricing page.",
  "",
  [...sections, ...unpriced].join("\n\n"),
  "",
].join("\n");

writeFileSync("PRICING_SOURCES.md", doc);
console.log(`Wrote PRICING_SOURCES.md (${PRICES.length} models, ${providers.length} providers)`);
