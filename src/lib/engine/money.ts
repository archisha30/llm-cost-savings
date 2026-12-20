/**
 * Rounds a USD amount to whole cents. Every money value the engine returns
 * goes through this, so what the user sees always adds up.
 */
export function roundCents(usd: number): number {
  return Math.round(usd * 100) / 100;
}
