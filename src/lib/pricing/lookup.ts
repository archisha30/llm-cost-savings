import { PRICES } from "./prices";
import type { ModelPrice } from "./types";

const normalise = (s: string) => s.trim().toLowerCase();

/**
 * Returns the price row for a provider + model. Matching ignores case and
 * surrounding spaces. Throws a clear error when the pair isn't in the table,
 * so a missing price can never silently become $0.
 */
export function getPrice(provider: string, model: string): ModelPrice {
  const providerRows = PRICES.filter((p) => normalise(p.provider) === normalise(provider));
  if (providerRows.length === 0) {
    const known = [...new Set(PRICES.map((p) => p.provider))].join(", ");
    throw new Error(`Unknown provider "${provider}". Known providers: ${known}.`);
  }

  const match = providerRows.find((p) => normalise(p.model) === normalise(model));
  if (!match) {
    const known = providerRows.map((p) => p.model).join(", ");
    throw new Error(
      `No price for model "${model}" from ${providerRows[0].provider}. Known models: ${known}.`,
    );
  }
  return match;
}
