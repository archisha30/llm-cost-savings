// Rate limits and the LLM spend cap, stored in Postgres so every server
// instance shares the same counts and a restart doesn't reset them.
import { createHash } from "node:crypto";
import { DAILY_CAP_USD, REQUESTS_PER_HOUR, type IntakeLimits } from "../intake/limits";
import type { Sql } from "./db";

/** On Vercel this header is set by the platform, so a caller can't fake it. */
export const clientIp = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";

/**
 * Counts a request and says whether it is within the limit for this clock
 * hour. One statement does both, so parallel requests can't slip past.
 */
export async function allowRequest(
  sql: Sql,
  scope: string,
  ip: string,
  maxPerHour: number,
): Promise<boolean> {
  // The address itself is never stored, only a one-way hash.
  const ipHash = createHash("sha256").update(ip).digest("hex");
  const rows = await sql`
    INSERT INTO request_counts (scope, ip_hash, hour, count)
    VALUES (${scope}, ${ipHash}, date_trunc('hour', now()), 1)
    ON CONFLICT (scope, ip_hash, hour) DO UPDATE SET count = request_counts.count + 1
    RETURNING count`;
  return rows[0].count <= maxPerHour;
}

export function createDbLimits(sql: Sql): IntakeLimits {
  return {
    allowRequest: (ip) => allowRequest(sql, "intake", ip, REQUESTS_PER_HOUR),

    async reserveSpend(usd) {
      if (usd > DAILY_CAP_USD) return false;
      // The WHERE makes the check and the update one step. No row back means over the cap.
      const rows = await sql`
        INSERT INTO llm_spend (day, usd) VALUES ((now() AT TIME ZONE 'utc')::date, ${usd})
        ON CONFLICT (day) DO UPDATE SET usd = llm_spend.usd + ${usd}
        WHERE llm_spend.usd + ${usd} <= ${DAILY_CAP_USD}
        RETURNING usd`;
      return rows.length > 0;
    },

    async settleSpend(reservedUsd, actualUsd) {
      await sql`
        UPDATE llm_spend SET usd = GREATEST(0, usd + ${actualUsd - reservedUsd}::float8)
        WHERE day = (now() AT TIME ZONE 'utc')::date`;
    },
  };
}
