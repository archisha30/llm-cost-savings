/** Size class of a model within its provider's lineup. */
export type ModelTier = "flagship" | "mid" | "small";

/**
 * One row of the pricing table. All prices are USD per million tokens
 * (MTok). Values come from the provider's official pricing page, recorded
 * in PRICING_SOURCES.md.
 */
export type ModelPrice = {
  provider: string;
  model: string;
  tier: ModelTier;
  inputPerMTok: number;
  outputPerMTok: number;
  /** null when the provider has no prompt caching for this model. */
  cacheWritePerMTok: number | null;
  /** null when the provider has no prompt caching for this model. */
  cacheReadPerMTok: number | null;
  /** Discount for batch requests, 0-1 (0.5 = 50% off); null if no batch API. */
  batchDiscount: number | null;
  /** Official page the prices were taken from. */
  sourceUrl: string;
  /** Date the prices were last checked, YYYY-MM-DD. */
  checkedOn: string;
};
