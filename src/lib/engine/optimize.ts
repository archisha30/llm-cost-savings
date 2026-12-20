import { getPrice } from "../pricing/lookup";
import { PRICES } from "../pricing/prices";
import type { ModelPrice } from "../pricing/types";
import type { WorkloadLine } from "../types";
import { currentMonthlyCost } from "./baseline";
import { roundCents } from "./money";
import { getTier, meetsRequirement, type QualityTier } from "./tiers";

const TOKENS_PER_MILLION = 1_000_000;
const MONTHS_PER_YEAR = 12;

/**
 * Share of cached-prefix tokens that hit the cache. The first request after
 * the cache expires has to write the prefix; the ones after it read it. A
 * prefix that is reused all day (system prompt, tool list, shared document)
 * misses only when its cache expires, so 9 reads per write is a cautious
 * steady-state guess. The other 10% are billed at the cache-write price, or
 * at the normal input price when the provider lists no write price.
 */
export const CACHE_HIT_RATE = 0.9;

/**
 * Share of requests easy enough for the same provider's smallest model
 * (short lookups, greetings, simple yes/no answers). 30% is an assumption,
 * not a measurement: a router sends those requests to the small model and
 * the rest to the main one.
 */
export const ROUTABLE_SHARE = 0.3;

/** Meterline's committed-capacity discount: a flat 20% off the final bill. */
export const COMMITMENT_DISCOUNT = 0.2;

/** Shown when the recommended model is sold by a different provider. */
export const PROVIDER_SWITCH_WARNING =
  "Switching provider means re-testing prompts and a new contract";

export type LeverSavings = {
  downgrade: number;
  caching: number;
  batch: number;
  routing: number;
  commitment: number;
};

export type ModelOption = {
  provider: string;
  model: string;
  /** This workload at the model's list price, before caching, batch, routing or commitment. */
  monthlyCost: number;
  tier: QualityTier;
  tradeOff: string;
};

export type LineResult = {
  baselineCost: number;
  finalCost: number;
  recommendedModel: { provider: string; model: string };
  /** True when the recommended model is sold by a different provider than today's. */
  switchesProvider: boolean;
  /** What to watch out for with this recommendation; null when there is nothing. */
  warning: string | null;
  oneSentenceReason: string;
  top3Options: ModelOption[];
  /** USD per month saved by each lever, applied in this order. */
  leverSavings: LeverSavings;
};

export type Totals = {
  baselineCost: number;
  finalCost: number;
  savings: number;
  leverSavings: LeverSavings;
};

export type WorkloadResult = {
  lines: LineResult[];
  monthly: Totals;
  annual: Totals;
};

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
const label = (s: string) => s.replace(/_/g, " ");

/** Monthly cost with prompt caching on the cached-prefix share of input tokens. */
function cachedCost(line: WorkloadLine, price: ModelPrice): number {
  if (price.cacheReadPerMTok === null || line.cachedPrefixShare === 0) {
    return currentMonthlyCost(line, price);
  }
  const writePrice = price.cacheWritePerMTok ?? price.inputPerMTok;
  const cachedTokenPrice =
    CACHE_HIT_RATE * price.cacheReadPerMTok + (1 - CACHE_HIT_RATE) * writePrice;
  const inputCost =
    line.avgInputTokens *
    ((1 - line.cachedPrefixShare) * price.inputPerMTok + line.cachedPrefixShare * cachedTokenPrice);
  const outputCost = line.avgOutputTokens * price.outputPerMTok;
  return (line.requestsPerMonth * (inputCost + outputCost)) / TOKENS_PER_MILLION;
}

/**
 * Monthly cost after caching, with the batch discount on the batchable share.
 * Where the provider doesn't stack the two discounts, each batchable request
 * gets only the larger one: either the cached price, or the batch price with
 * no caching, whichever is cheaper.
 */
function cachedAndBatchedCost(line: WorkloadLine, price: ModelPrice): number {
  const cached = cachedCost(line, price);
  if (price.batchDiscount === null) return cached;
  const batched = price.batchStacksWithCache
    ? cached * (1 - price.batchDiscount)
    : Math.min(cached, currentMonthlyCost(line, price) * (1 - price.batchDiscount));
  return (1 - line.batchableShare) * cached + line.batchableShare * batched;
}

/** Models that meet the line's requirement, cheapest list cost first. */
function qualifyingModels(line: WorkloadLine, current: ModelPrice) {
  return PRICES.map((price) => ({
    price,
    tier: getTier(line.taskType, price.model),
    listCost: currentMonthlyCost(line, price),
  }))
    .filter((c) => meetsRequirement(c.tier, line.qualityRequirement))
    .sort(
      (a, b) =>
        a.listCost - b.listCost ||
        // On a tie, keep the current model so we never suggest a pointless switch.
        Number(b.price === current) - Number(a.price === current) ||
        a.price.provider.localeCompare(b.price.provider) ||
        a.price.model.localeCompare(b.price.model),
    );
}

function tradeOff(
  option: { price: ModelPrice; tier: QualityTier; listCost: number },
  current: ModelPrice,
  baselineCost: number,
  line: WorkloadLine,
): string {
  const parts = [`${label(option.tier)} for ${label(line.taskType)}`];
  if (option.price === current) {
    parts.push("your current model");
  } else if (baselineCost > 0) {
    const change = (option.listCost - baselineCost) / baselineCost;
    if (Math.abs(change) < 0.005) parts.push("same list cost as today");
    else
      parts.push(
        `${Math.round(Math.abs(change) * 100)}% ${change < 0 ? "cheaper" : "more expensive"} than today`,
      );
  }
  if (option.price.cacheReadPerMTok === null) parts.push("no prompt caching");
  if (option.price.batchDiscount === null) parts.push("no batch discount");
  return parts.join("; ");
}

/**
 * Works out the cheapest way to run one workload line. The five levers are
 * applied in a fixed order, each on the cost left by the one before, so a
 * dollar is never counted twice:
 *
 *   a) downgrade  - cheapest model whose tier meets the requirement
 *   b) caching    - on the recommended model's cache prices
 *   c) batch      - on the batchable share, after caching (the larger of the
 *                   two discounts where a provider does not stack them)
 *   d) routing    - only if no downgrade happened
 *   e) commitment - Meterline's 20% off what is left
 *
 * The steps are calculated on unrounded numbers. Each step's bill is then
 * rounded to cents, and a saving is the difference between two rounded
 * bills, so the rounded savings still add up to the rounded total.
 *
 * Pure and deterministic: same line in, same result out.
 */
export function optimizeLine(line: WorkloadLine): LineResult {
  const current = getPrice(line.provider, line.model);
  const currentTier = getTier(line.taskType, current.model);
  const baselineCost = currentMonthlyCost(line, current);

  // a) Downgrade. A frontier requirement keeps the model the user chose
  // (moving between frontier models is a sideways move, not a downgrade),
  // and we never recommend a model that costs more than today.
  const options = qualifyingModels(line, current);
  const cheapest = options[0];
  const recommended =
    line.qualityRequirement !== "frontier" && cheapest && cheapest.listCost <= baselineCost
      ? cheapest.price
      : current;
  const downgraded = recommended !== current;
  const afterDowngrade = currentMonthlyCost(line, recommended);

  // b) Caching and c) batch, on the recommended model's prices.
  const afterCaching = cachedCost(line, recommended);
  const afterBatch = cachedAndBatchedCost(line, recommended);

  // d) Routing: only when we kept the model. If we already replaced it,
  // there is nothing left to route away from.
  let afterRouting = afterBatch;
  if (!downgraded) {
    const smallest = PRICES.find(
      (p) => p.provider === recommended.provider && p.tier === "small",
    );
    if (
      smallest &&
      smallest !== recommended &&
      getTier(line.taskType, smallest.model) !== "not_suitable"
    ) {
      const routed =
        (1 - ROUTABLE_SHARE) * afterBatch + ROUTABLE_SHARE * cachedAndBatchedCost(line, smallest);
      afterRouting = Math.min(afterBatch, routed);
    }
  }

  // e) Commitment.
  const afterCommitment = afterRouting * (1 - COMMITMENT_DISCOUNT);

  // The bill after each step, in cents-exact dollars.
  const bill = {
    today: roundCents(baselineCost),
    downgrade: roundCents(afterDowngrade),
    caching: roundCents(afterCaching),
    batch: roundCents(afterBatch),
    routing: roundCents(afterRouting),
    commitment: roundCents(afterCommitment),
  };
  // roundCents here only removes floating-point dust such as 14.219999999999999.
  const leverSavings: LeverSavings = {
    downgrade: roundCents(bill.today - bill.downgrade),
    caching: roundCents(bill.downgrade - bill.caching),
    batch: roundCents(bill.caching - bill.batch),
    routing: roundCents(bill.batch - bill.routing),
    commitment: roundCents(bill.routing - bill.commitment),
  };

  const switchesProvider = recommended.provider !== current.provider;

  const bar = `your ${label(line.qualityRequirement)} bar for ${label(line.taskType)}`;
  let oneSentenceReason: string;
  if (line.qualityRequirement === "frontier") {
    oneSentenceReason = `You need frontier quality for ${label(line.taskType)}, so we keep ${current.model} and the savings come from how you call it, not which model you call.`;
  } else if (downgraded) {
    oneSentenceReason = `${recommended.model} (${recommended.provider}) is the cheapest model that meets ${bar}, at ${usd(afterDowngrade)} a month list price against ${usd(baselineCost)} today.`;
  } else if (meetsRequirement(currentTier, line.qualityRequirement)) {
    oneSentenceReason = `${current.model} is already the cheapest model that meets ${bar}, so the savings come from how you call it, not which model you call.`;
  } else {
    oneSentenceReason = `${current.model} is rated ${label(currentTier)} for ${label(line.taskType)}, below ${bar}, but every model that meets it costs more, so we kept it and the savings come from how you call it.`;
  }

  return {
    baselineCost: bill.today,
    finalCost: bill.commitment,
    recommendedModel: { provider: recommended.provider, model: recommended.model },
    switchesProvider,
    warning: switchesProvider ? PROVIDER_SWITCH_WARNING : null,
    oneSentenceReason,
    top3Options: options.slice(0, 3).map((o) => ({
      provider: o.price.provider,
      model: o.price.model,
      monthlyCost: roundCents(o.listCost),
      tier: o.tier,
      tradeOff: tradeOff(o, current, baselineCost, line),
    })),
    leverSavings,
  };
}

const LEVERS = ["downgrade", "caching", "batch", "routing", "commitment"] as const;

function scale(totals: Totals, factor: number): Totals {
  const leverSavings = { ...totals.leverSavings };
  for (const lever of LEVERS) leverSavings[lever] = roundCents(leverSavings[lever] * factor);
  return {
    baselineCost: roundCents(totals.baselineCost * factor),
    finalCost: roundCents(totals.finalCost * factor),
    savings: roundCents(totals.savings * factor),
    leverSavings,
  };
}

/** Optimizes every line and adds them up, per month and per year. */
export function optimizeWorkload(lines: WorkloadLine[]): WorkloadResult {
  const results = lines.map(optimizeLine);
  const monthly: Totals = {
    baselineCost: 0,
    finalCost: 0,
    savings: 0,
    leverSavings: { downgrade: 0, caching: 0, batch: 0, routing: 0, commitment: 0 },
  };
  for (const r of results) {
    monthly.baselineCost = roundCents(monthly.baselineCost + r.baselineCost);
    monthly.finalCost = roundCents(monthly.finalCost + r.finalCost);
    for (const lever of LEVERS) {
      monthly.leverSavings[lever] = roundCents(monthly.leverSavings[lever] + r.leverSavings[lever]);
    }
  }
  monthly.savings = roundCents(monthly.baselineCost - monthly.finalCost);
  return { lines: results, monthly, annual: scale(monthly, MONTHS_PER_YEAR) };
}
