// Creates the database tables if they don't exist yet. Safe to run again.
// Run with: npm run db:setup
import { neon } from "@neondatabase/serverless";

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  const sql = neon(process.env.DATABASE_URL);

  // What a public report page shows. No email or company in here, by design.
  await sql`CREATE TABLE IF NOT EXISTS reports (
    id text PRIMARY KEY,
    lines jsonb NOT NULL,
    result jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`;
  // Private details, kept apart from the public report.
  await sql`CREATE TABLE IF NOT EXISTS leads (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    report_id text NOT NULL REFERENCES reports (id),
    email text NOT NULL,
    company text,
    role text,
    spend_band text,
    wants_call boolean NOT NULL DEFAULT false,
    price_alerts boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
  )`;
  await sql`CREATE TABLE IF NOT EXISTS request_counts (
    scope text NOT NULL,
    ip_hash text NOT NULL,
    hour timestamptz NOT NULL,
    count integer NOT NULL,
    PRIMARY KEY (scope, ip_hash, hour)
  )`;
  await sql`CREATE TABLE IF NOT EXISTS llm_spend (
    day date PRIMARY KEY,
    usd double precision NOT NULL
  )`;
  console.log("Database tables are ready.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
