import { getPrice } from "../pricing/lookup";
import type { ModelPrice } from "../pricing/types";
import type { WorkloadLine } from "../types";

const TOKENS_PER_MILLION = 1_000_000;

/**
 * What one workload line costs per month today, in USD, at list prices.
 * No caching, batch or discounts yet:
 *
 *   requestsPerMonth × (avgInputTokens × inputPerMTok + avgOutputTokens × outputPerMTok) / 1,000,000
 *
 * `price` defaults to the pricing-table row for the line's provider + model
 * (throws if it isn't there). Tests pass a fixed price so they don't change
 * when real prices do.
 */
export function currentMonthlyCost(
  line: WorkloadLine,
  price: ModelPrice = getPrice(line.provider, line.model),
): number {
  const costPerRequest =
    (line.avgInputTokens * price.inputPerMTok + line.avgOutputTokens * price.outputPerMTok) /
    TOKENS_PER_MILLION;
  return line.requestsPerMonth * costPerRequest;
}
