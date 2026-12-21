import { getIntakeKey } from "@/lib/intake/config";
import { createGeminiCaller } from "@/lib/intake/gemini";
import { handleIntake } from "@/lib/intake/handle-intake";
import { createMemoryLimits } from "@/lib/intake/limits";
import { getSql } from "@/lib/server/db";
import { createDbLimits } from "@/lib/server/limits";

// Only for local development without a database. getIntakeKey keeps the
// intake off on Vercel until there is one.
const memoryLimits = createMemoryLimits();

export async function POST(request: Request) {
  const apiKey = getIntakeKey();
  const sql = getSql();
  return handleIntake(request, {
    callLlm: apiKey ? createGeminiCaller(apiKey) : null,
    limits: sql ? createDbLimits(sql) : memoryLimits,
  });
}
