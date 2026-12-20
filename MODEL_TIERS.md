# Model Tiers

Every model in `src/lib/pricing/prices.ts` gets a quality tier for each task type. The cost engine only recommends a model whose tier meets the user's requirement: equal or better counts, so `frontier` meets everything, `good_enough` meets `good_enough` and `cheapest`, and `cheapest_that_works` meets only `cheapest`. The same data is in code in `src/lib/engine/tiers.ts`.

All scores were read from the linked pages on 2026-12-20, except LMArena, which was read on 2026-12-18 (its data is from 15 Dec). Artificial Analysis released Intelligence Index v5.1 and AutomationBench-AA v1.5 between my two reads; where a model has no score on the new version, the old one is used and marked. Each model's score is from its top-scoring setting on Artificial Analysis (usually maximum reasoning effort).

## The rule

For a task with a benchmark, each model's score is compared with the best score among our 16 models:

| Share of the best score | Tier |
| --- | --- |
| 85% or more | frontier |
| 50% to 85% | good_enough |
| 15% to 50% | cheapest_that_works |
| under 15% | not_suitable |

`not_suitable` is a fourth value I added. Without it, every model would meet the `cheapest` requirement, so the engine would recommend the cheapest model in the table (Ministral 3B) even for agentic work, where it scores 0.7%.

### Cap on smallest models

Each provider's smallest model (Claude Haiku 5.5, gpt-6-luna, gemini-3.5-flash-lite, Ministral 3 3B, deepseek-flash, gpt-oss-20b) also has a ceiling, whatever its score:

| Task type | Highest tier a smallest model can get |
| --- | --- |
| code_generation, agentic | cheapest_that_works |
| chat | good_enough only with a chat benchmark score; none has one today, so cheapest_that_works |
| rag_qa, summarisation | good_enough with an AA-LCR score, otherwise cheapest_that_works |
| classification_extraction | good_enough |

This cap is my judgment, not something the benchmarks say. The scores are measured at each model's highest reasoning setting, which uses far more output tokens than a typical workload, and small models fall furthest when that setting is turned down. On Intelligence Index v5.0.2, gpt-6-luna drops from 27.9 at max to 9.7 at low and Claude Haiku 5.5 from 36.5 to 18.6, while Claude Fable 5.2 only drops from 64.8 to 53.9. Without the cap, the engine told people to replace a flagship with the smallest model for good_enough chat and claimed about 99% savings.

## Benchmark per task type

| Task type | Evidence | Basis |
| --- | --- | --- |
| chat | [LMArena Text](https://arena.ai/leaderboard/text) for the 4 models in its top 15 (of 430); everything else falls back to the [Artificial Analysis Intelligence Index](https://artificialanalysis.ai/leaderboards/models) | benchmark for 4 models, judgment for 12 |
| classification_extraction | No current benchmark. The Intelligence Index tier moved up one step, because short fixed-format output is easier than the Index's tasks. Models with almost no Index score are placed by [IFBench](https://artificialanalysis.ai/evaluations/ifbench) instead | judgment |
| summarisation | No summarisation benchmark. [AA-LCR](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) (reading and reasoning over 10k-100k token documents) is the closest skill; models without an LCR score fall back to the Intelligence Index | judgment |
| code_generation | Average of [FrontierCode-AA 2.0](https://artificialanalysis.ai/evaluations/frontiercode-2-0) (changes to real open-source repos, graded on whether a maintainer would merge) and [Terminal-Bench 4.1](https://artificialanalysis.ai/evaluations/terminalbench-4-1) (agentic coding in a terminal). Terminal-Bench alone where FrontierCode has no score | benchmark, capped for smallest models |
| rag_qa | [AA-LCR](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning); models without an LCR score fall back to the Intelligence Index | benchmark, judgment for 6 models |
| agentic | [AutomationBench-AA](https://artificialanalysis.ai/evaluations/automationbench-aa) (share of objectives completed in simulated SaaS apps without guardrail violations) | benchmark, capped for smallest models |

## Summary


| Model | Provider | chat | classification_extraction | summarisation | code_generation | rag_qa | agentic |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Claude Fable 5.2 | Anthropic | frontier | frontier | frontier | frontier | frontier | frontier |
| Claude Sonnet 5.5 | Anthropic | good_enough | frontier | frontier | frontier | frontier | good_enough |
| Claude Haiku 5.5 | Anthropic | cheapest_that_works | good_enough | good_enough | cheapest_that_works | good_enough | cheapest_that_works |
| gpt-6.3-astra | OpenAI | frontier | frontier | frontier | frontier | frontier | frontier |
| gpt-6.2-sol | OpenAI | frontier | frontier | frontier | frontier | frontier | good_enough |
| gpt-6-luna | OpenAI | cheapest_that_works | good_enough | good_enough | cheapest_that_works | good_enough | cheapest_that_works |
| gemini-4-carbon | Google Gemini | frontier | frontier | frontier | frontier | frontier | frontier |
| gemini-4-hydrogen | Google Gemini | frontier | frontier | good_enough | good_enough | good_enough | frontier |
| gemini-3.5-flash-lite | Google Gemini | cheapest_that_works | good_enough | good_enough | not_suitable | good_enough | cheapest_that_works |
| Mistral Large 4 | Mistral | cheapest_that_works | good_enough | cheapest_that_works | cheapest_that_works | cheapest_that_works | good_enough |
| Mistral Small 4 | Mistral | cheapest_that_works | cheapest_that_works | good_enough | not_suitable | good_enough | not_suitable |
| Ministral 3 (3B) | Mistral | cheapest_that_works | cheapest_that_works | cheapest_that_works | not_suitable | cheapest_that_works | not_suitable |
| deepseek-v4-pro | DeepSeek | good_enough | good_enough | frontier | cheapest_that_works | frontier | good_enough |
| deepseek-flash | DeepSeek | cheapest_that_works | good_enough | cheapest_that_works | cheapest_that_works | cheapest_that_works | cheapest_that_works |
| gpt-oss-120b | Groq | cheapest_that_works | good_enough | good_enough | not_suitable | good_enough | not_suitable |
| gpt-oss-20b | Groq | cheapest_that_works | good_enough | cheapest_that_works | not_suitable | cheapest_that_works | not_suitable |

## chat

| Model | Tier | Basis | Evidence |
| --- | --- | --- | --- |
| Claude Fable 5.2 | frontier | [benchmark](https://arena.ai/leaderboard/text) | LMArena Text rank 6 of 430, score 1,507 |
| Claude Sonnet 5.5 | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no LMArena score, so placed by general ability (Intelligence Index v5.1 52.0) |
| Claude Haiku 5.5 | cheapest_that_works | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no LMArena score, so placed by general ability (Intelligence Index v5.1 34.1). Capped: no chat benchmark supports good_enough for this smallest model (its score alone would give good_enough) |
| gpt-6.3-astra | frontier | [benchmark](https://arena.ai/leaderboard/text) | LMArena Text rank 1 of 430, score 1,549 |
| gpt-6.2-sol | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no LMArena score, so placed by general ability (Intelligence Index v5.1 53.8) |
| gpt-6-luna | cheapest_that_works | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no LMArena score, so placed by general ability (Intelligence Index v5.1 24.4) |
| gemini-4-carbon | frontier | [benchmark](https://arena.ai/leaderboard/text) | LMArena Text rank 2 of 430, score 1,528 |
| gemini-4-hydrogen | frontier | [benchmark](https://arena.ai/leaderboard/text) | LMArena Text rank 15 of 430, score 1,495 |
| gemini-3.5-flash-lite | cheapest_that_works | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no LMArena score, so placed by general ability (Intelligence Index 11.7 on v5.0.2; no v5.1 score yet) |
| Mistral Large 4 | cheapest_that_works | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no LMArena score, so placed by general ability (Intelligence Index v5.1 24.4) |
| Mistral Small 4 | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/ifbench) | Judgment: not on LMArena and Intelligence Index 4.3 on v5.0.2; no v5.1 score yet; IFBench instruction following 48.2% is enough for simple FAQ-style chat |
| Ministral 3 (3B) | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/ifbench) | Judgment: not on LMArena and no Intelligence Index score; IFBench instruction following 26.8% is enough for simple FAQ-style chat |
| deepseek-v4-pro | good_enough | [judgment](https://arena.ai/leaderboard/text) | Judgment: LMArena Text score 1,458 (top is 1,549) but outside the top 15; above what its Intelligence Index (23.1 on v5.0.2) alone suggests |
| deepseek-flash | cheapest_that_works | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no LMArena score, so placed by general ability (Intelligence Index v5.1 37.7). Capped: no chat benchmark supports good_enough for this smallest model (its score alone would give good_enough) |
| gpt-oss-120b | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/ifbench) | Judgment: not on LMArena and Intelligence Index 3.8 on v5.0.2; no v5.1 score yet; IFBench instruction following 69.0% is enough for simple FAQ-style chat |
| gpt-oss-20b | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/ifbench) | Judgment: not on LMArena and no Intelligence Index score; IFBench instruction following 65.1% is enough for simple FAQ-style chat |

## classification_extraction

| Model | Tier | Basis | Evidence |
| --- | --- | --- | --- |
| Claude Fable 5.2 | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 61.6 tier |
| Claude Sonnet 5.5 | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 52.0 tier |
| Claude Haiku 5.5 | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 34.1 tier. Capped: a smallest model is never frontier (its score alone would give frontier) |
| gpt-6.3-astra | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 61.5 tier |
| gpt-6.2-sol | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 53.8 tier |
| gpt-6-luna | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 24.4 tier |
| gemini-4-carbon | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 55.1 tier |
| gemini-4-hydrogen | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 49.9 tier |
| gemini-3.5-flash-lite | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index 11.7 on v5.0.2; no v5.1 score yet tier |
| Mistral Large 4 | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 24.4 tier |
| Mistral Small 4 | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/ifbench) | Judgment: Intelligence Index 4.3 on v5.0.2; no v5.1 score yet; placed by IFBench instruction following 48.2% (good_enough at 60%+, cheapest_that_works at 25%+) |
| Ministral 3 (3B) | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/ifbench) | Judgment: no Intelligence Index score; placed by IFBench instruction following 26.8% (good_enough at 60%+, cheapest_that_works at 25%+) |
| deepseek-v4-pro | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index 23.1 on v5.0.2; no v5.1 score yet tier |
| deepseek-flash | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 37.7 tier. Capped: a smallest model is never frontier (its score alone would give frontier) |
| gpt-oss-120b | good_enough | [judgment](https://artificialanalysis.ai/evaluations/ifbench) | Judgment: Intelligence Index 3.8 on v5.0.2; no v5.1 score yet; placed by IFBench instruction following 69.0% (good_enough at 60%+, cheapest_that_works at 25%+) |
| gpt-oss-20b | good_enough | [judgment](https://artificialanalysis.ai/evaluations/ifbench) | Judgment: no Intelligence Index score; placed by IFBench instruction following 65.1% (good_enough at 60%+, cheapest_that_works at 25%+) |

## summarisation

| Model | Tier | Basis | Evidence |
| --- | --- | --- | --- |
| Claude Fable 5.2 | frontier | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 83.3% |
| Claude Sonnet 5.5 | frontier | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 82.7% |
| Claude Haiku 5.5 | good_enough | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 82.7%. Capped: a smallest model is never frontier (its score alone would give frontier) |
| gpt-6.3-astra | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 61.5) |
| gpt-6.2-sol | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 53.8) |
| gpt-6-luna | good_enough | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 83.3%. Capped: a smallest model is never frontier (its score alone would give frontier) |
| gemini-4-carbon | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 55.1) |
| gemini-4-hydrogen | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 49.9) |
| gemini-3.5-flash-lite | good_enough | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 76.0%. Capped: a smallest model is never frontier (its score alone would give frontier) |
| Mistral Large 4 | cheapest_that_works | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 24.4) |
| Mistral Small 4 | good_enough | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 49.7% |
| Ministral 3 (3B) | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 17.0% |
| deepseek-v4-pro | frontier | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 80.3% |
| deepseek-flash | cheapest_that_works | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 37.7). Capped: no document-reading benchmark supports good_enough for this smallest model (its score alone would give good_enough) |
| gpt-oss-120b | good_enough | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 52.0% |
| gpt-oss-20b | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 34.7% |

## code_generation

| Model | Tier | Basis | Evidence |
| --- | --- | --- | --- |
| Claude Fable 5.2 | frontier | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 48.8%, Terminal-Bench 4.1 61.6% (average 55.2%) |
| Claude Sonnet 5.5 | frontier | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 41.9%, Terminal-Bench 4.1 65.2% (average 53.5%) |
| Claude Haiku 5.5 | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 34.9%, Terminal-Bench 4.1 33.3% (average 34.1%). Capped: a smallest model is never good_enough for code (its score alone would give good_enough) |
| gpt-6.3-astra | frontier | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 48.4%, Terminal-Bench 4.1 66.2% (average 57.3%) |
| gpt-6.2-sol | frontier | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 44.4%, Terminal-Bench 4.1 60.1% (average 52.2%) |
| gpt-6-luna | cheapest_that_works | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 25.2%, Terminal-Bench 4.1 12.6% (average 18.9%) |
| gemini-4-carbon | frontier | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 40.6%, Terminal-Bench 4.1 66.2% (average 53.4%) |
| gemini-4-hydrogen | good_enough | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 39.0%, Terminal-Bench 4.1 55.1% (average 47.0%) |
| gemini-3.5-flash-lite | not_suitable | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 6.0%, Terminal-Bench 4.1 1.0% (average 3.5%) |
| Mistral Large 4 | cheapest_that_works | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 15.0%, Terminal-Bench 4.1 24.7% (average 19.9%) |
| Mistral Small 4 | not_suitable | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 0.0%, Terminal-Bench 4.1 0.0% (average 0.0%) |
| Ministral 3 (3B) | not_suitable | [benchmark](https://artificialanalysis.ai/evaluations/terminalbench-4-1) | No FrontierCode score; Terminal-Bench 4.1 0.0% |
| deepseek-v4-pro | cheapest_that_works | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 17.1%, Terminal-Bench 4.1 14.1% (average 15.6%) |
| deepseek-flash | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 28.4%, Terminal-Bench 4.1 53.0% (average 40.7%). Capped: a smallest model is never good_enough for code (its score alone would give good_enough) |
| gpt-oss-120b | not_suitable | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 0.0%, Terminal-Bench 4.1 0.0% (average 0.0%) |
| gpt-oss-20b | not_suitable | [benchmark](https://artificialanalysis.ai/evaluations/terminalbench-4-1) | No FrontierCode score; Terminal-Bench 4.1 0.0% |

## rag_qa

| Model | Tier | Basis | Evidence |
| --- | --- | --- | --- |
| Claude Fable 5.2 | frontier | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 83.3% |
| Claude Sonnet 5.5 | frontier | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 82.7% |
| Claude Haiku 5.5 | good_enough | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 82.7%. Capped: a smallest model is never frontier (its score alone would give frontier) |
| gpt-6.3-astra | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 61.5) |
| gpt-6.2-sol | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 53.8) |
| gpt-6-luna | good_enough | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 83.3%. Capped: a smallest model is never frontier (its score alone would give frontier) |
| gemini-4-carbon | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 55.1) |
| gemini-4-hydrogen | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 49.9) |
| gemini-3.5-flash-lite | good_enough | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 76.0%. Capped: a smallest model is never frontier (its score alone would give frontier) |
| Mistral Large 4 | cheapest_that_works | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 24.4) |
| Mistral Small 4 | good_enough | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 49.7% |
| Ministral 3 (3B) | cheapest_that_works | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 17.0% |
| deepseek-v4-pro | frontier | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 80.3% |
| deepseek-flash | cheapest_that_works | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 37.7). Capped: no document-reading benchmark supports good_enough for this smallest model (its score alone would give good_enough) |
| gpt-oss-120b | good_enough | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 52.0% |
| gpt-oss-20b | cheapest_that_works | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 34.7% |

## agentic

| Model | Tier | Basis | Evidence |
| --- | --- | --- | --- |
| Claude Fable 5.2 | frontier | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA v1.5 81.3% |
| Claude Sonnet 5.5 | good_enough | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA v1.5 69.3% |
| Claude Haiku 5.5 | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA v1.5 45.9%. Capped: a smallest model is never good_enough for agentic work (its score alone would give good_enough) |
| gpt-6.3-astra | frontier | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA v1.5 82.4% |
| gpt-6.2-sol | good_enough | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA v1.5 68.9% |
| gpt-6-luna | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA v1.5 45.9%. Capped: a smallest model is never good_enough for agentic work (its score alone would give good_enough) |
| gemini-4-carbon | frontier | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA v1.5 77.5% |
| gemini-4-hydrogen | frontier | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA v1.5 85.4% |
| gemini-3.5-flash-lite | cheapest_that_works | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA v1.5 34.1% |
| Mistral Large 4 | good_enough | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA v1.5 58.8% |
| Mistral Small 4 | not_suitable | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA v1.5 0.6% |
| Ministral 3 (3B) | not_suitable | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA v1.0.6 0.7%; no v1.5 score yet |
| deepseek-v4-pro | good_enough | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA v1.5 52.7% |
| deepseek-flash | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA v1.5 75.8%. Capped: a smallest model is never good_enough for agentic work (its score alone would give frontier) |
| gpt-oss-120b | not_suitable | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA v1.5 0.0% |
| gpt-oss-20b | not_suitable | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA v1.0.6 0.2%; no v1.5 score yet |

## What changed on Day 5, and why

| Task type | Model | Before | Now | Why |
| --- | --- | --- | --- | --- |
| chat | Claude Haiku 5.5 | good_enough | cheapest_that_works | Capped: no chat benchmark supports good_enough for this smallest model (its score alone would give good_enough) |
| chat | deepseek-flash | good_enough | cheapest_that_works | Capped: no chat benchmark supports good_enough for this smallest model (its score alone would give good_enough) |
| classification_extraction | Claude Haiku 5.5 | frontier | good_enough | Capped: a smallest model is never frontier (its score alone would give frontier) |
| classification_extraction | deepseek-flash | frontier | good_enough | Capped: a smallest model is never frontier (its score alone would give frontier) |
| summarisation | Claude Haiku 5.5 | frontier | good_enough | Capped: a smallest model is never frontier (its score alone would give frontier) |
| summarisation | gpt-6-luna | frontier | good_enough | Capped: a smallest model is never frontier (its score alone would give frontier) |
| summarisation | gemini-3.5-flash-lite | frontier | good_enough | Capped: a smallest model is never frontier (its score alone would give frontier) |
| summarisation | deepseek-flash | good_enough | cheapest_that_works | Capped: no document-reading benchmark supports good_enough for this smallest model (its score alone would give good_enough) |
| code_generation | Claude Haiku 5.5 | good_enough | cheapest_that_works | Capped: a smallest model is never good_enough for code (its score alone would give good_enough) |
| code_generation | deepseek-flash | good_enough | cheapest_that_works | Capped: a smallest model is never good_enough for code (its score alone would give good_enough) |
| rag_qa | Claude Haiku 5.5 | frontier | good_enough | Capped: a smallest model is never frontier (its score alone would give frontier) |
| rag_qa | gpt-6-luna | frontier | good_enough | Capped: a smallest model is never frontier (its score alone would give frontier) |
| rag_qa | gemini-3.5-flash-lite | frontier | good_enough | Capped: a smallest model is never frontier (its score alone would give frontier) |
| rag_qa | deepseek-flash | good_enough | cheapest_that_works | Capped: no document-reading benchmark supports good_enough for this smallest model (its score alone would give good_enough) |
| agentic | Claude Sonnet 5.5 | frontier | good_enough | New benchmark version: AutomationBench-AA v1.5 69.3%, against a best score of 85.4%, is under the 85% line for frontier |
| agentic | gpt-6.2-sol | frontier | good_enough | New benchmark version: AutomationBench-AA v1.5 68.9%, against a best score of 85.4%, is under the 85% line for frontier |
| agentic | gpt-6-luna | good_enough | cheapest_that_works | Capped: a smallest model is never good_enough for agentic work (its score alone would give good_enough) |
| agentic | deepseek-flash | frontier | cheapest_that_works | Capped: a smallest model is never good_enough for agentic work (its score alone would give frontier) |

## Where judgment was used

- **Smallest-model cap:** see above. deepseek-flash is the one to question: it scores 75.8% on AutomationBench-AA v1.5, which would make it frontier for agentic work, and it beats deepseek-v4-pro there. I capped it anyway to keep one simple rule.

- **chat:** LMArena scores only 5 of our 16 models. The 4 in its top 15 are frontier. DeepSeek V4 Pro (1,458) is below the top 15, so I placed it at good_enough, above its Intelligence Index tier. The rest use the Intelligence Index, which measures general ability, not chat. Four small open models score almost nothing on the Index, so I placed them at cheapest_that_works on their IFBench instruction-following scores, as simple FAQ-style chat models.
- **classification_extraction:** no benchmark at all. I assumed that a short label or JSON output is easier than the Index's multi-step tasks, so each model sits one tier above its Index tier.
- **summarisation:** no benchmark. I used long-document reading (AA-LCR) as the closest skill, so summarisation tiers match rag_qa.
- **rag_qa:** AA-LCR has no score for gpt-6.3-astra, gpt-6.2-sol, gemini-4-carbon, gemini-4-hydrogen, Mistral Large 4 or deepseek-flash, so they fall back to the Intelligence Index.

## Caveats

- AA-LCR scores bunch together at the top (0.76 to 0.83), so it barely separates small models from flagships. That is why the cap holds smallest models at good_enough for rag_qa. It does not test retrieval quality either.
- Artificial Analysis marks AA-LCR and IFBench as legacy evaluations.
- Scores are from each model's top setting. At lower reasoning effort, scores are lower but so are output tokens.
- deepseek-v4-pro uses the "DeepSeek V4 Pro 0813" scores. DeepSeek's pricing page does not say which snapshot `deepseek-v4-pro` serves.
