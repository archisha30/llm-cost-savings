# Model Tiers

Every model in `src/lib/pricing/prices.ts` gets a quality tier for each task type. The cost engine only recommends a model whose tier meets the user's requirement: equal or better counts, so `frontier` meets everything, `good_enough` meets `good_enough` and `cheapest`, and `cheapest_that_works` meets only `cheapest`. The same data is in code in `src/lib/engine/tiers.ts`.

All scores were read from the linked pages on 2026-12-18. Each model's score is from its top-scoring setting on Artificial Analysis (usually maximum reasoning effort).

## The rule

For a task with a benchmark, each model's score is compared with the best score among our 16 models:

| Share of the best score | Tier |
| --- | --- |
| 85% or more | frontier |
| 50% to 85% | good_enough |
| 15% to 50% | cheapest_that_works |
| under 15% | not_suitable |

`not_suitable` is a fourth value I added. Without it, every model would meet the `cheapest` requirement, so the engine would recommend the cheapest model in the table (Ministral 3B) even for agentic work, where it scores 0.7%.

## Benchmark per task type

| Task type | Evidence | Basis |
| --- | --- | --- |
| chat | [LMArena Text](https://arena.ai/leaderboard/text) for the 4 models in its top 15 (of 430); everything else falls back to the [Artificial Analysis Intelligence Index](https://artificialanalysis.ai/leaderboards/models) | benchmark for 4 models, judgment for 12 |
| classification_extraction | No current benchmark. The Intelligence Index tier moved up one step, because short fixed-format output is easier than the Index's tasks. Models with almost no Index score are placed by [IFBench](https://artificialanalysis.ai/evaluations/ifbench) instead | judgment |
| summarisation | No summarisation benchmark. [AA-LCR](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) (reading and reasoning over 10k-100k token documents) is the closest skill; models without an LCR score fall back to the Intelligence Index | judgment |
| code_generation | Average of [FrontierCode-AA 2.0](https://artificialanalysis.ai/evaluations/frontiercode-2-0) (changes to real open-source repos, graded on whether a maintainer would merge) and [Terminal-Bench 4.1](https://artificialanalysis.ai/evaluations/terminalbench-4-1) (agentic coding in a terminal). Terminal-Bench alone where FrontierCode has no score | benchmark |
| rag_qa | [AA-LCR](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning); models without an LCR score fall back to the Intelligence Index | benchmark, judgment for 6 models |
| agentic | [AutomationBench-AA](https://artificialanalysis.ai/evaluations/automationbench-aa) (share of objectives completed in simulated SaaS apps without guardrail violations) | benchmark |

## Summary


| Model | Provider | chat | classification_extraction | summarisation | code_generation | rag_qa | agentic |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Claude Fable 5.2 | Anthropic | frontier | frontier | frontier | frontier | frontier | frontier |
| Claude Sonnet 5.5 | Anthropic | good_enough | frontier | frontier | frontier | frontier | frontier |
| Claude Haiku 5.5 | Anthropic | good_enough | frontier | frontier | good_enough | frontier | cheapest_that_works |
| gpt-6.3-astra | OpenAI | frontier | frontier | frontier | frontier | frontier | frontier |
| gpt-6.2-sol | OpenAI | frontier | frontier | frontier | frontier | frontier | frontier |
| gpt-6-luna | OpenAI | cheapest_that_works | good_enough | frontier | cheapest_that_works | frontier | good_enough |
| gemini-4-carbon | Google Gemini | frontier | frontier | frontier | frontier | frontier | frontier |
| gemini-4-hydrogen | Google Gemini | frontier | frontier | good_enough | good_enough | good_enough | frontier |
| gemini-3.5-flash-lite | Google Gemini | cheapest_that_works | good_enough | frontier | not_suitable | frontier | cheapest_that_works |
| Mistral Large 4 | Mistral | cheapest_that_works | good_enough | cheapest_that_works | cheapest_that_works | cheapest_that_works | good_enough |
| Mistral Small 4 | Mistral | cheapest_that_works | cheapest_that_works | good_enough | not_suitable | good_enough | not_suitable |
| Ministral 3 (3B) | Mistral | cheapest_that_works | cheapest_that_works | cheapest_that_works | not_suitable | cheapest_that_works | not_suitable |
| deepseek-v4-pro | DeepSeek | good_enough | good_enough | frontier | cheapest_that_works | frontier | good_enough |
| deepseek-flash | DeepSeek | good_enough | frontier | good_enough | good_enough | good_enough | frontier |
| gpt-oss-120b | Groq | cheapest_that_works | good_enough | good_enough | not_suitable | good_enough | not_suitable |
| gpt-oss-20b | Groq | cheapest_that_works | good_enough | cheapest_that_works | not_suitable | cheapest_that_works | not_suitable |

## chat

| Model | Tier | Basis | Evidence |
| --- | --- | --- | --- |
| Claude Fable 5.2 | frontier | [benchmark](https://arena.ai/leaderboard/text) | LMArena Text rank 6 of 430, score 1,507 |
| Claude Sonnet 5.5 | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no LMArena score, so placed by general ability (Intelligence Index 54.7) |
| Claude Haiku 5.5 | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no LMArena score, so placed by general ability (Intelligence Index 36.5) |
| gpt-6.3-astra | frontier | [benchmark](https://arena.ai/leaderboard/text) | LMArena Text rank 1 of 430, score 1,549 |
| gpt-6.2-sol | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no LMArena score, so placed by general ability (Intelligence Index 57.3) |
| gpt-6-luna | cheapest_that_works | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no LMArena score, so placed by general ability (Intelligence Index 27.9) |
| gemini-4-carbon | frontier | [benchmark](https://arena.ai/leaderboard/text) | LMArena Text rank 2 of 430, score 1,528 |
| gemini-4-hydrogen | frontier | [benchmark](https://arena.ai/leaderboard/text) | LMArena Text rank 15 of 430, score 1,495 |
| gemini-3.5-flash-lite | cheapest_that_works | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no LMArena score, so placed by general ability (Intelligence Index 11.7) |
| Mistral Large 4 | cheapest_that_works | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no LMArena score, so placed by general ability (Intelligence Index 26.1) |
| Mistral Small 4 | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/ifbench) | Judgment: not on LMArena and Intelligence Index 4.3; IFBench instruction following 48.2% is enough for simple FAQ-style chat |
| Ministral 3 (3B) | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/ifbench) | Judgment: not on LMArena and no Intelligence Index score; IFBench instruction following 26.8% is enough for simple FAQ-style chat |
| deepseek-v4-pro | good_enough | [judgment](https://arena.ai/leaderboard/text) | Judgment: LMArena Text score 1,458 (top is 1,549) but outside the top 15; above what its Intelligence Index (23.1) alone suggests |
| deepseek-flash | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no LMArena score, so placed by general ability (Intelligence Index 40.6) |
| gpt-oss-120b | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/ifbench) | Judgment: not on LMArena and Intelligence Index 3.8; IFBench instruction following 69.0% is enough for simple FAQ-style chat |
| gpt-oss-20b | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/ifbench) | Judgment: not on LMArena and no Intelligence Index score; IFBench instruction following 65.1% is enough for simple FAQ-style chat |

## classification_extraction

| Model | Tier | Basis | Evidence |
| --- | --- | --- | --- |
| Claude Fable 5.2 | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index 64.8 tier |
| Claude Sonnet 5.5 | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index 54.7 tier |
| Claude Haiku 5.5 | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index 36.5 tier |
| gpt-6.3-astra | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index 64.0 tier |
| gpt-6.2-sol | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index 57.3 tier |
| gpt-6-luna | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index 27.9 tier |
| gemini-4-carbon | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index 60.1 tier |
| gemini-4-hydrogen | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index 54.1 tier |
| gemini-3.5-flash-lite | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index 11.7 tier |
| Mistral Large 4 | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index 26.1 tier |
| Mistral Small 4 | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/ifbench) | Judgment: Intelligence Index 4.3; placed by IFBench instruction following 48.2% (good_enough at 60%+, cheapest_that_works at 25%+) |
| Ministral 3 (3B) | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/ifbench) | Judgment: no Intelligence Index score; placed by IFBench instruction following 26.8% (good_enough at 60%+, cheapest_that_works at 25%+) |
| deepseek-v4-pro | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index 23.1 tier |
| deepseek-flash | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index 40.6 tier |
| gpt-oss-120b | good_enough | [judgment](https://artificialanalysis.ai/evaluations/ifbench) | Judgment: Intelligence Index 3.8; placed by IFBench instruction following 69.0% (good_enough at 60%+, cheapest_that_works at 25%+) |
| gpt-oss-20b | good_enough | [judgment](https://artificialanalysis.ai/evaluations/ifbench) | Judgment: no Intelligence Index score; placed by IFBench instruction following 65.1% (good_enough at 60%+, cheapest_that_works at 25%+) |

## summarisation

| Model | Tier | Basis | Evidence |
| --- | --- | --- | --- |
| Claude Fable 5.2 | frontier | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 83.3% |
| Claude Sonnet 5.5 | frontier | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 82.7% |
| Claude Haiku 5.5 | frontier | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 82.7% |
| gpt-6.3-astra | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index 64.0) |
| gpt-6.2-sol | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index 57.3) |
| gpt-6-luna | frontier | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 83.3% |
| gemini-4-carbon | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index 60.1) |
| gemini-4-hydrogen | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index 54.1) |
| gemini-3.5-flash-lite | frontier | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 76.0% |
| Mistral Large 4 | cheapest_that_works | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index 26.1) |
| Mistral Small 4 | good_enough | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 49.7% |
| Ministral 3 (3B) | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 17.0% |
| deepseek-v4-pro | frontier | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 80.3% |
| deepseek-flash | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index 40.6) |
| gpt-oss-120b | good_enough | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 52.0% |
| gpt-oss-20b | cheapest_that_works | [judgment](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 34.7% |

## code_generation

| Model | Tier | Basis | Evidence |
| --- | --- | --- | --- |
| Claude Fable 5.2 | frontier | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 48.8%, Terminal-Bench 4.1 61.6% (average 55.2%) |
| Claude Sonnet 5.5 | frontier | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 41.9%, Terminal-Bench 4.1 65.2% (average 53.5%) |
| Claude Haiku 5.5 | good_enough | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 34.9%, Terminal-Bench 4.1 33.3% (average 34.1%) |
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
| deepseek-flash | good_enough | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 28.4%, Terminal-Bench 4.1 53.0% (average 40.7%) |
| gpt-oss-120b | not_suitable | [benchmark](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | FrontierCode-AA 2.0 0.0%, Terminal-Bench 4.1 0.0% (average 0.0%) |
| gpt-oss-20b | not_suitable | [benchmark](https://artificialanalysis.ai/evaluations/terminalbench-4-1) | No FrontierCode score; Terminal-Bench 4.1 0.0% |

## rag_qa

| Model | Tier | Basis | Evidence |
| --- | --- | --- | --- |
| Claude Fable 5.2 | frontier | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 83.3% |
| Claude Sonnet 5.5 | frontier | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 82.7% |
| Claude Haiku 5.5 | frontier | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 82.7% |
| gpt-6.3-astra | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index 64.0) |
| gpt-6.2-sol | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index 57.3) |
| gpt-6-luna | frontier | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 83.3% |
| gemini-4-carbon | frontier | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index 60.1) |
| gemini-4-hydrogen | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index 54.1) |
| gemini-3.5-flash-lite | frontier | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 76.0% |
| Mistral Large 4 | cheapest_that_works | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index 26.1) |
| Mistral Small 4 | good_enough | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 49.7% |
| Ministral 3 (3B) | cheapest_that_works | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 17.0% |
| deepseek-v4-pro | frontier | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 80.3% |
| deepseek-flash | good_enough | [judgment](https://artificialanalysis.ai/leaderboards/models) | Judgment: no AA-LCR score, so placed by general ability (Intelligence Index 40.6) |
| gpt-oss-120b | good_enough | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 52.0% |
| gpt-oss-20b | cheapest_that_works | [benchmark](https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning) | AA-LCR 34.7% |

## agentic

| Model | Tier | Basis | Evidence |
| --- | --- | --- | --- |
| Claude Fable 5.2 | frontier | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA 76.4% |
| Claude Sonnet 5.5 | frontier | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA 71.8% |
| Claude Haiku 5.5 | cheapest_that_works | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA 35.4% |
| gpt-6.3-astra | frontier | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA 76.2% |
| gpt-6.2-sol | frontier | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA 71.3% |
| gpt-6-luna | good_enough | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA 53.2% |
| gemini-4-carbon | frontier | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA 77.8% |
| gemini-4-hydrogen | frontier | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA 76.1% |
| gemini-3.5-flash-lite | cheapest_that_works | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA 25.0% |
| Mistral Large 4 | good_enough | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA 57.8% |
| Mistral Small 4 | not_suitable | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA 1.0% |
| Ministral 3 (3B) | not_suitable | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA 0.7% |
| deepseek-v4-pro | good_enough | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA 56.7% |
| deepseek-flash | frontier | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA 73.4% |
| gpt-oss-120b | not_suitable | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA 0.2% |
| gpt-oss-20b | not_suitable | [benchmark](https://artificialanalysis.ai/evaluations/automationbench-aa) | AutomationBench-AA 0.2% |

## Where judgment was used

- **chat:** LMArena scores only 5 of our 16 models. The 4 in its top 15 are frontier. DeepSeek V4 Pro (1,458) is below the top 15, so I placed it at good_enough, above its Intelligence Index tier. The rest use the Intelligence Index, which measures general ability, not chat. Four small open models score almost nothing on the Index, so I placed them at cheapest_that_works on their IFBench instruction-following scores, as simple FAQ-style chat models.
- **classification_extraction:** no benchmark at all. I assumed that a short label or JSON output is easier than the Index's multi-step tasks, so each model sits one tier above its Index tier.
- **summarisation:** no benchmark. I used long-document reading (AA-LCR) as the closest skill, so summarisation tiers match rag_qa.
- **rag_qa:** AA-LCR has no score for gpt-6.3-astra, gpt-6.2-sol, gemini-4-carbon, gemini-4-hydrogen, Mistral Large 4 or deepseek-flash, so they fall back to the Intelligence Index.

## Caveats

- AA-LCR scores bunch together at the top (0.76 to 0.83), so small models such as gpt-6-luna and gemini-3.5-flash-lite land in frontier for rag_qa. That is what the benchmark shows. It does not test retrieval quality.
- Artificial Analysis marks AA-LCR and IFBench as legacy evaluations.
- Scores are from each model's top setting. At lower reasoning effort, scores are lower but so are output tokens.
- deepseek-v4-pro uses the "DeepSeek V4 Pro 0813" scores. DeepSeek's pricing page does not say which snapshot `deepseek-v4-pro` serves.
