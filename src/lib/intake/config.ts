/**
 * The Gemini key if the AI intake is on, otherwise null. It is off when the key
 * is missing or INTAKE_ENABLED=false, and on Vercel when there is no database to
 * hold the spend cap. Server only: never pass the key to a
 * client component.
 */
export function getIntakeKey(): string | null {
  if (process.env.INTAKE_ENABLED === "false") return null;
  if (process.env.VERCEL && !process.env.DATABASE_URL) return null;
  return process.env.GEMINI_API_KEY || null;
}
