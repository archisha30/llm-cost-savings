import type { ModelPrice } from "./types";

// Every number below was copied from the provider's own pricing page on
// 2026-12-17. Do not edit a price without re-checking its sourceUrl and
// updating checkedOn, then regenerate PRICING_SOURCES.md
// (npm run pricing:sources).

const CHECKED_ON = "2026-12-17";

const ANTHROPIC_URL = "https://platform.claude.com/docs/en/about-claude/pricing";
const OPENAI_URL = "https://developers.openai.com/api/docs/pricing";
const GOOGLE_URL = "https://aistudio.google.com/docs/pricing";
const MISTRAL_URL = "https://docs.mistral.ai/inference/pricing";
const MISTRAL_BATCH_URL = "https://docs.mistral.ai/inference/batch-processing";
const DEEPSEEK_URL = "https://api-docs.deepseek.com/quick_start/pricing";

const GEMINI_4_CACHE_NOTE =
  "Implicit caching only, with no cache-write fee as of 2026-12-17. The page warns that from 2027-01-12 cache writes on all Gemini 4 models cost 1.25x the input price.";

export const PRICES: readonly ModelPrice[] = [
  // Anthropic
  {
    provider: "Anthropic",
    model: "Claude Fable 5.2",
    tier: "flagship",
    inputPerMTok: 8,
    outputPerMTok: 40,
    cacheWritePerMTok: 10,
    cacheReadPerMTok: 0.2,
    batchDiscount: 0.5,
    sourceUrl: ANTHROPIC_URL,
    checkedOn: CHECKED_ON,
    notes: "Cache write is the 5-minute rate; 1-hour cache writes cost $16 per 1M tokens.",
  },
  {
    provider: "Anthropic",
    model: "Claude Sonnet 5.5",
    tier: "mid",
    inputPerMTok: 2,
    outputPerMTok: 10,
    cacheWritePerMTok: 2.5,
    cacheReadPerMTok: 0.1,
    batchDiscount: 0.5,
    sourceUrl: ANTHROPIC_URL,
    checkedOn: CHECKED_ON,
    notes: "Cache write is the 5-minute rate; 1-hour cache writes cost $4 per 1M tokens.",
  },
  {
    provider: "Anthropic",
    model: "Claude Haiku 5.5",
    tier: "small",
    inputPerMTok: 0.1,
    outputPerMTok: 0.5,
    cacheWritePerMTok: 0.125,
    cacheReadPerMTok: 0.01,
    batchDiscount: 0.5,
    sourceUrl: ANTHROPIC_URL,
    checkedOn: CHECKED_ON,
    notes:
      "Prices are for prompts up to 100,000 tokens. Prompts over 100,000 tokens cost $0.50 input / $2.50 output / $0.625 cache write / $0.05 cache read. Cache write is the 5-minute rate; 1-hour writes cost $0.20.",
  },

  // OpenAI
  {
    provider: "OpenAI",
    model: "gpt-6.3-astra",
    tier: "flagship",
    inputPerMTok: 8,
    outputPerMTok: 40,
    cacheWritePerMTok: 10,
    cacheReadPerMTok: 0.4,
    batchDiscount: 0.5,
    sourceUrl: OPENAI_URL,
    checkedOn: CHECKED_ON,
    notes:
      "Standard short-context rates. Cache write is the 30-minute rate; 12-hour writes cost $20 per 1M tokens.",
  },
  {
    provider: "OpenAI",
    model: "gpt-6.2-sol",
    tier: "mid",
    inputPerMTok: 2,
    outputPerMTok: 10,
    cacheWritePerMTok: 2.5,
    cacheReadPerMTok: 0.1,
    batchDiscount: 0.5,
    sourceUrl: OPENAI_URL,
    checkedOn: CHECKED_ON,
    notes:
      "Standard short-context rates. Cache write is the 30-minute rate; 12-hour writes cost $5 per 1M tokens.",
  },
  {
    provider: "OpenAI",
    model: "gpt-6-luna",
    tier: "small",
    inputPerMTok: 0.1,
    outputPerMTok: 0.5,
    cacheWritePerMTok: 0.125,
    cacheReadPerMTok: 0.01,
    batchDiscount: 0.5,
    sourceUrl: OPENAI_URL,
    checkedOn: CHECKED_ON,
    notes:
      "Standard short-context rates. Cache write is the 30-minute rate; 12-hour writes cost $0.25 per 1M tokens.",
  },

  // Google Gemini
  {
    provider: "Google Gemini",
    model: "gemini-4-carbon",
    tier: "flagship",
    inputPerMTok: 4,
    outputPerMTok: 20,
    cacheWritePerMTok: null,
    cacheReadPerMTok: 0.2,
    batchDiscount: 0.5,
    sourceUrl: GOOGLE_URL,
    checkedOn: CHECKED_ON,
    notes: GEMINI_4_CACHE_NOTE,
  },
  {
    provider: "Google Gemini",
    model: "gemini-4-hydrogen",
    tier: "mid",
    inputPerMTok: 1.5,
    outputPerMTok: 7.5,
    cacheWritePerMTok: null,
    cacheReadPerMTok: 0.075,
    batchDiscount: 0.5,
    sourceUrl: GOOGLE_URL,
    checkedOn: CHECKED_ON,
    notes: GEMINI_4_CACHE_NOTE,
  },
  {
    provider: "Google Gemini",
    model: "gemini-3.5-flash-lite",
    tier: "small",
    inputPerMTok: 0.3,
    outputPerMTok: 2.5,
    cacheWritePerMTok: null,
    cacheReadPerMTok: 0.03,
    batchDiscount: 0.5,
    sourceUrl: GOOGLE_URL,
    checkedOn: CHECKED_ON,
    notes:
      "No per-token cache-write price listed; cached content is billed for storage at $1.00 per 1M tokens per hour.",
  },

  // Mistral
  {
    provider: "Mistral",
    model: "Mistral Large 4",
    tier: "flagship",
    inputPerMTok: 0.7,
    outputPerMTok: 2.1,
    cacheWritePerMTok: null,
    cacheReadPerMTok: 0.07,
    batchDiscount: 0.5,
    sourceUrl: MISTRAL_URL,
    checkedOn: CHECKED_ON,
    notes: `No cache-write price listed. Batch 50% discount from ${MISTRAL_BATCH_URL}.`,
  },
  {
    provider: "Mistral",
    model: "Mistral Small 4",
    tier: "mid",
    inputPerMTok: 0.15,
    outputPerMTok: 0.6,
    cacheWritePerMTok: null,
    cacheReadPerMTok: null,
    batchDiscount: 0.5,
    sourceUrl: MISTRAL_URL,
    checkedOn: CHECKED_ON,
    notes: `No cached-input price listed for this model. Batch 50% discount from ${MISTRAL_BATCH_URL}.`,
  },
  {
    provider: "Mistral",
    model: "Ministral 3 (3B)",
    tier: "small",
    inputPerMTok: 0.1,
    outputPerMTok: 0.1,
    cacheWritePerMTok: null,
    cacheReadPerMTok: null,
    batchDiscount: 0.5,
    sourceUrl: MISTRAL_URL,
    checkedOn: CHECKED_ON,
    notes: `No cached-input price listed for this model. Batch 50% discount from ${MISTRAL_BATCH_URL}.`,
  },

  // DeepSeek (only two models are listed, so there is no mid tier)
  {
    provider: "DeepSeek",
    model: "deepseek-v4-pro",
    tier: "flagship",
    inputPerMTok: 1.32,
    outputPerMTok: 3.96,
    cacheWritePerMTok: null,
    cacheReadPerMTok: 0.044,
    batchDiscount: null,
    sourceUrl: DEEPSEEK_URL,
    checkedOn: CHECKED_ON,
    notes:
      "Peak rates (01:00-04:00 and 06:00-10:00 UTC, Monday-Friday). Off-peak rates are half: $0.66 input / $1.98 output / $0.022 cache hit. Caching is automatic: cache misses are billed at the input price. No batch pricing listed.",
  },
  {
    provider: "DeepSeek",
    model: "deepseek-flash",
    tier: "small",
    inputPerMTok: 0.3,
    outputPerMTok: 1.2,
    cacheWritePerMTok: null,
    cacheReadPerMTok: 0.006,
    batchDiscount: null,
    sourceUrl: DEEPSEEK_URL,
    checkedOn: CHECKED_ON,
    notes:
      "Served by DeepSeek-V4.1-Flash-1214. Peak rates (01:00-04:00 and 06:00-10:00 UTC, Monday-Friday). Off-peak rates are half: $0.15 input / $0.60 output / $0.003 cache hit. Caching is automatic: cache misses are billed at the input price. No batch pricing listed.",
  },
];

/** Providers we could not price from an official page, and why. */
export const UNPRICED: readonly { provider: string; reason: string; urls: string[] }[] = [
  {
    provider: "Llama (Groq / Together)",
    reason:
      "Groq lists its Llama models (llama-3.1-8b-instant, llama-3.3-70b-versatile) as 'Contact Sales' with no public price, and Together's pricing page lists Llama only under fine-tuning, not serverless inference. No official per-token inference price found on 2026-12-17.",
    urls: ["https://console.groq.com/docs/models", "https://www.together.ai/pricing"],
  },
];
