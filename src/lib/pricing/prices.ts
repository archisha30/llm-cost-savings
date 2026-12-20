import type { ModelPrice } from "./types";

// Every number below was copied from the provider's own pricing page on
// 2026-12-17 (Groq rows on 2026-12-18). Do not edit a price without re-checking its sourceUrl and
// updating checkedOn, then regenerate PRICING_SOURCES.md
// (npm run pricing:sources).

const CHECKED_ON = "2026-12-17";

const ANTHROPIC_URL = "https://platform.claude.com/docs/en/about-claude/pricing";
const OPENAI_URL = "https://developers.openai.com/api/docs/pricing";
const GOOGLE_URL = "https://aistudio.google.com/docs/pricing";
const MISTRAL_URL = "https://docs.mistral.ai/inference/pricing";
const MISTRAL_BATCH_URL = "https://docs.mistral.ai/inference/batch-processing";
const DEEPSEEK_URL = "https://api-docs.deepseek.com/quick_start/pricing";
const GROQ_URL = "https://console.groq.com/docs/models";
const GROQ_CACHE_URL = "https://console.groq.com/docs/prompt-caching";
const GROQ_BATCH_URL = "https://console.groq.com/docs/batch";
const GROQ_CHECKED_ON = "2026-12-18";

const GROQ_NOTE = `Open-weight model (OpenAI GPT-OSS) hosted on Groq. Caching is automatic with no write fee; cached input is 50% off (${GROQ_CACHE_URL}). Batch is 50% off (${GROQ_BATCH_URL}), but the batch discount does not stack with the caching discount: all batch tokens are billed at the batch rate.`;

const GEMINI_4_CACHE_NOTE =
  "Implicit caching only, with no cache-write fee as of 2026-12-17. The page warns that from 2027-01-12 cache writes on all Gemini 4 models cost 1.25x the input price.";

// batchStacksWithCache, checked against official docs on 2026-12-20:
// - Anthropic, true: "Cache multipliers stack with other pricing modifiers,
//   including the Batch API discount" (pricing page).
// - OpenAI, true: the Batch price table lists cached input at half the
//   standard cached price (pricing page).
// - Google, true: the Batch price tables list context caching at half the
//   standard caching price (pricing page). The batch guide says batch cache
//   hits pay "standard context caching rates", which conflicts; we follow the
//   pricing page.
// - Mistral, false: neither the batch nor the caching docs mention combining them.
// - DeepSeek, false: no batch API, so it never applies.
// - Groq, false: "The batch discount does not stack with prompt caching
//   discounts" (batch docs).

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
    batchStacksWithCache: true,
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
    batchStacksWithCache: true,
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
    batchStacksWithCache: true,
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
    batchStacksWithCache: true,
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
    batchStacksWithCache: true,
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
    batchStacksWithCache: true,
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
    batchStacksWithCache: true,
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
    batchStacksWithCache: true,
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
    batchStacksWithCache: true,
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
    batchStacksWithCache: false,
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
    batchStacksWithCache: false,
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
    batchStacksWithCache: false,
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
    batchStacksWithCache: false,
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
    batchStacksWithCache: false,
    sourceUrl: DEEPSEEK_URL,
    checkedOn: CHECKED_ON,
    notes:
      "Served by DeepSeek-V4.1-Flash-1214. Peak rates (01:00-04:00 and 06:00-10:00 UTC, Monday-Friday). Off-peak rates are half: $0.15 input / $0.60 output / $0.003 cache hit. Caching is automatic: cache misses are billed at the input price. No batch pricing listed.",
  },

  // Groq (open-weight models on a hosted provider). Only two GPT-OSS sizes
  // have public prices, so there is no mid tier.
  {
    provider: "Groq",
    model: "gpt-oss-120b",
    tier: "flagship",
    inputPerMTok: 0.33,
    outputPerMTok: 0.71,
    cacheWritePerMTok: null,
    cacheReadPerMTok: 0.17,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    sourceUrl: GROQ_URL,
    checkedOn: GROQ_CHECKED_ON,
    notes: GROQ_NOTE,
  },
  {
    provider: "Groq",
    model: "gpt-oss-20b",
    tier: "small",
    inputPerMTok: 0.17,
    outputPerMTok: 0.36,
    cacheWritePerMTok: null,
    cacheReadPerMTok: 0.09,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    sourceUrl: GROQ_URL,
    checkedOn: GROQ_CHECKED_ON,
    notes: GROQ_NOTE,
  },
];

/** Providers we could not price from an official page, and why. */
export const UNPRICED: readonly { provider: string; reason: string; urls: string[] }[] = [
  {
    provider: "Llama (Groq / Together)",
    reason:
      "Groq lists its Llama models (llama-3.1-8b-instant, llama-3.3-70b-versatile) as 'Contact Sales' with no public price. Together's Llama 3.3 70B, Llama 4 Scout and Llama 4 Maverick pages say 'Available on dedicated endpoints; contact for pricing', and its pricing page lists Llama only under fine-tuning. No official per-token inference price found on 2026-12-18, so GPT-OSS on Groq is used as the open-weight hosted provider instead.",
    urls: [
      "https://console.groq.com/docs/models",
      "https://www.together.ai/pricing",
      "https://www.together.ai/models/llama-3-3-70b",
    ],
  },
];
