import { afterEach, describe, expect, it, vi } from "vitest";
import { createGeminiCaller } from "./gemini";

const request = { system: "", user: "", schema: {}, signal: new AbortController().signal };
const answer = () =>
  Response.json({
    status: "completed",
    steps: [{ type: "model_output", content: [{ type: "text", text: "{}" }] }],
  });
const status = (code: number) => () => new Response(null, { status: code });

function stubFetch(...responses: (() => Response)[]) {
  const fetch = vi.fn(async () => responses.shift()!());
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

afterEach(() => vi.unstubAllGlobals());

describe("createGeminiCaller", () => {
  it("tries once more when Gemini is overloaded", async () => {
    const fetch = stubFetch(status(503), answer);
    expect((await createGeminiCaller("key")(request)).text).toBe("{}");
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("gives up after the second try", async () => {
    const fetch = stubFetch(status(503), status(503));
    await expect(createGeminiCaller("key")(request)).rejects.toThrow("HTTP 503");
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("does not repeat other errors, such as a rate limit", async () => {
    const fetch = stubFetch(status(429));
    await expect(createGeminiCaller("key")(request)).rejects.toThrow("HTTP 429");
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
