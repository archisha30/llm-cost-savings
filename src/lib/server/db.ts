// The database connection. Server only: DATABASE_URL is a secret.
import { neon } from "@neondatabase/serverless";

export type Sql = ReturnType<typeof neon<false, false>>;

/** null when no database is set up, so the calculator still works without one. */
export function getSql(): Sql | null {
  const url = process.env.DATABASE_URL;
  return url ? neon(url) : null;
}
