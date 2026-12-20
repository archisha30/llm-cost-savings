// Rate limit and daily spend cap for the AI intake, behind a small interface
// so the storage can change without touching the endpoint.

export const REQUESTS_PER_HOUR = 5;
export const DAILY_CAP_USD = 1;

const HOUR_MS = 60 * 60 * 1000;

export interface IntakeLimits {
  /** Counts a request from this IP. False if it already used its 5 in the last hour. */
  allowRequest(ip: string): Promise<boolean>;
  /**
   * Sets money aside before an LLM call. False if it would take today's total
   * over the cap. Reserving first means calls running at the same time can't
   * slip past the cap together.
   */
  reserveSpend(usd: number): Promise<boolean>;
  /** Replaces a reservation with what the call really cost. */
  settleSpend(reservedUsd: number, actualUsd: number): Promise<void>;
}

/**
 * TODO(tomorrow): back this with Supabase. In memory, the counts are lost on
 * every restart, and on Vercel each server instance keeps its own, so the
 * limits only hold fully when a single server is running.
 */
export function createMemoryLimits(now: () => number = Date.now): IntakeLimits {
  const requestTimes = new Map<string, number[]>();
  let spendDay = "";
  let spentUsd = 0;

  /** Starts again from $0 when the UTC date changes. */
  function rollDay() {
    const today = new Date(now()).toISOString().slice(0, 10);
    if (today !== spendDay) {
      spendDay = today;
      spentUsd = 0;
    }
  }

  return {
    async allowRequest(ip) {
      const cutoff = now() - HOUR_MS;
      // Forget old requests from everyone, so the map can't grow forever.
      for (const [key, times] of requestTimes) {
        const recent = times.filter((t) => t > cutoff);
        if (recent.length > 0) requestTimes.set(key, recent);
        else requestTimes.delete(key);
      }
      const recent = requestTimes.get(ip) ?? [];
      if (recent.length >= REQUESTS_PER_HOUR) return false;
      requestTimes.set(ip, [...recent, now()]);
      return true;
    },

    async reserveSpend(usd) {
      rollDay();
      if (spentUsd + usd > DAILY_CAP_USD) return false;
      spentUsd += usd;
      return true;
    },

    async settleSpend(reservedUsd, actualUsd) {
      rollDay();
      spentUsd = Math.max(0, spentUsd - reservedUsd + actualUsd);
    },
  };
}
