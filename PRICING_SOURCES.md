# Pricing Sources

Generated from `src/lib/pricing/prices.ts` by `npm run pricing:sources`. Do not edit by hand.
All prices are USD per 1M tokens, copied from each provider's official pricing page.

## Anthropic
- Claude Fable 5.2 (flagship): input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Note: Cache write is the 5-minute rate; 1-hour cache writes cost $16 per 1M tokens.
- Claude Sonnet 5.5 (mid): input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Note: Cache write is the 5-minute rate; 1-hour cache writes cost $4 per 1M tokens.
- Claude Haiku 5.5 (small): input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Note: Prices are for prompts up to 100,000 tokens. Prompts over 100,000 tokens cost $0.50 input / $2.50 output / $0.625 cache write / $0.05 cache read. Cache write is the 5-minute rate; 1-hour writes cost $0.20.
- Prompt caching (Claude Fable 5.2): write $10 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Prompt caching (Claude Sonnet 5.5): write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Prompt caching (Claude Haiku 5.5): write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Batch (Claude Fable 5.2): 50% off input and output, stacks with caching — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Batch (Claude Sonnet 5.5): 50% off input and output, stacks with caching — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Batch (Claude Haiku 5.5): 50% off input and output, stacks with caching — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17

## OpenAI
- gpt-6.3-astra (flagship): input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
  - Note: Standard short-context rates. Cache write is the 30-minute rate; 12-hour writes cost $20 per 1M tokens.
- gpt-6.2-sol (mid): input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
  - Note: Standard short-context rates. Cache write is the 30-minute rate; 12-hour writes cost $5 per 1M tokens.
- gpt-6-luna (small): input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
  - Note: Standard short-context rates. Cache write is the 30-minute rate; 12-hour writes cost $0.25 per 1M tokens.
- Prompt caching (gpt-6.3-astra): write $10 / read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Prompt caching (gpt-6.2-sol): write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Prompt caching (gpt-6-luna): write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Batch (gpt-6.3-astra): 50% off input and output, stacks with caching — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Batch (gpt-6.2-sol): 50% off input and output, stacks with caching — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Batch (gpt-6-luna): 50% off input and output, stacks with caching — https://developers.openai.com/api/docs/pricing — checked 2026-12-17

## Google Gemini
- gemini-4-carbon (flagship): input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-17
  - Note: Implicit caching only, with no cache-write fee as of 2026-12-17. The page warns that from 2027-01-12 cache writes on all Gemini 4 models cost 1.25x the input price.
- gemini-4-hydrogen (mid): input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-17
  - Note: Implicit caching only, with no cache-write fee as of 2026-12-17. The page warns that from 2027-01-12 cache writes on all Gemini 4 models cost 1.25x the input price.
- gemini-3.5-flash-lite (small): input $0.3 / output $2.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-17
  - Note: No per-token cache-write price listed; cached content is billed for storage at $1.00 per 1M tokens per hour.
- Prompt caching (gemini-4-carbon): write not listed separately / read $0.2 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- Prompt caching (gemini-4-hydrogen): write not listed separately / read $0.075 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- Prompt caching (gemini-3.5-flash-lite): write not listed separately / read $0.03 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- Batch (gemini-4-carbon): 50% off input and output, stacks with caching — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- Batch (gemini-4-hydrogen): 50% off input and output, stacks with caching — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- Batch (gemini-3.5-flash-lite): 50% off input and output, stacks with caching — https://aistudio.google.com/docs/pricing — checked 2026-12-17

## Mistral
- Mistral Large 4 (flagship): input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
  - Note: No cache-write price listed. Batch 50% discount from https://docs.mistral.ai/inference/batch-processing.
- Mistral Small 4 (mid): input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
  - Note: No cached-input price listed for this model. Batch 50% discount from https://docs.mistral.ai/inference/batch-processing.
- Ministral 3 (3B) (small): input $0.1 / output $0.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
  - Note: No cached-input price listed for this model. Batch 50% discount from https://docs.mistral.ai/inference/batch-processing.
- Prompt caching (Mistral Large 4): write not listed separately / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Prompt caching (Mistral Small 4): none listed — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Prompt caching (Ministral 3 (3B)): none listed — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Batch (Mistral Large 4): 50% off input and output, not stacked with caching — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Batch (Mistral Small 4): 50% off input and output — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Batch (Ministral 3 (3B)): 50% off input and output — https://docs.mistral.ai/inference/pricing — checked 2026-12-17

## DeepSeek
- deepseek-v4-pro (flagship): input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
  - Note: Peak rates (01:00-04:00 and 06:00-10:00 UTC, Monday-Friday). Off-peak rates are half: $0.66 input / $1.98 output / $0.022 cache hit. Caching is automatic: cache misses are billed at the input price. No batch pricing listed.
- deepseek-flash (small): input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
  - Note: Served by DeepSeek-V4.1-Flash-1214. Peak rates (01:00-04:00 and 06:00-10:00 UTC, Monday-Friday). Off-peak rates are half: $0.15 input / $0.60 output / $0.003 cache hit. Caching is automatic: cache misses are billed at the input price. No batch pricing listed.
- Prompt caching (deepseek-v4-pro): write not listed separately / read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
- Prompt caching (deepseek-flash): write not listed separately / read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
- Batch (deepseek-v4-pro): none listed — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
- Batch (deepseek-flash): none listed — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17

## Groq
- gpt-oss-120b (flagship): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
  - Note: Open-weight model (OpenAI GPT-OSS) hosted on Groq. Caching is automatic with no write fee; cached input is 50% off (https://console.groq.com/docs/prompt-caching). Batch is 50% off (https://console.groq.com/docs/batch), but the batch discount does not stack with the caching discount: all batch tokens are billed at the batch rate.
- gpt-oss-20b (small): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
  - Note: Open-weight model (OpenAI GPT-OSS) hosted on Groq. Caching is automatic with no write fee; cached input is 50% off (https://console.groq.com/docs/prompt-caching). Batch is 50% off (https://console.groq.com/docs/batch), but the batch discount does not stack with the caching discount: all batch tokens are billed at the batch rate.
- Prompt caching (gpt-oss-120b): write not listed separately / read $0.17 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
- Prompt caching (gpt-oss-20b): write not listed separately / read $0.09 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
- Batch (gpt-oss-120b): 50% off input and output, not stacked with caching — https://console.groq.com/docs/models — checked 2026-12-18
- Batch (gpt-oss-20b): 50% off input and output, not stacked with caching — https://console.groq.com/docs/models — checked 2026-12-18

## Llama (Groq / Together)
- Not priced: Groq lists its Llama models (llama-3.1-8b-instant, llama-3.3-70b-versatile) as 'Contact Sales' with no public price. Together's Llama 3.3 70B, Llama 4 Scout and Llama 4 Maverick pages say 'Available on dedicated endpoints; contact for pricing', and its pricing page lists Llama only under fine-tuning. No official per-token inference price found on 2026-12-18, so GPT-OSS on Groq is used as the open-weight hosted provider instead.
- Checked: https://console.groq.com/docs/models
- Checked: https://www.together.ai/pricing
- Checked: https://www.together.ai/models/llama-3-3-70b
