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
  /**
   * Price to write a prompt prefix into the cache. null when the provider
   * lists no separate write price (e.g. automatic caching where the first
   * request is billed as normal input) or the model has no caching.
   */
  cacheWritePerMTok: number | null;
  /** Price to read cached input tokens; null when the model has no caching. */
  cacheReadPerMTok: number | null;
  /** Discount for batch requests, 0-1 (0.5 = 50% off); null if no batch API. */
  batchDiscount: number | null;
  /**
   * True when the provider's docs say (or its batch price table shows) that a
   * cached token in a batch request gets both discounts. False when they say
   * it doesn't, or say nothing: we never claim a saving we can't source.
   */
  batchStacksWithCache: boolean;
  /** Official page the prices were taken from. */
  sourceUrl: string;
  /** Date the prices were last checked, YYYY-MM-DD. */
  checkedOn: string;
  /** Pricing rules that the numbers alone don't capture. */
  notes?: string;
};
