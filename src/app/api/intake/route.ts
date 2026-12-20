import { getIntakeKey } from "@/lib/intake/config";
import { createGeminiCaller } from "@/lib/intake/gemini";
import { handleIntake } from "@/lib/intake/handle-intake";
import { createMemoryLimits } from "@/lib/intake/limits";

// One shared instance, so the counts carry over between requests.
const limits = createMemoryLimits();

export async function POST(request: Request) {
  const apiKey = getIntakeKey();
  return handleIntake(request, {
    callLlm: apiKey ? createGeminiCaller(apiKey) : null,
    limits,
  });
}
