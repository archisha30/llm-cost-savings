/**
 * The Gemini key if the AI intake is on, otherwise null. It is off when the key
 * is missing or INTAKE_ENABLED=false. Server only: never pass the key to a
 * client component.
 */
export function getIntakeKey(): string | null {
  if (process.env.INTAKE_ENABLED === "false") return null;
  return process.env.GEMINI_API_KEY || null;
}
