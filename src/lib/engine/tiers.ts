import type { QualityRequirement, TaskType } from "../types";

// Quality tier of every model in ../pricing/prices.ts for every task type.
// MODEL_TIERS.md shows the same data as tables, with the rule behind each
// placement. Scores were read from the linked pages on 2026-12-20, except
// LMArena (2026-12-18) and any score marked with an older version.

/**
 * How well a model does one kind of task, best first. "not_suitable" means
 * the benchmark shows the model mostly fails the task, so it is never
 * recommended for it, not even for the "cheapest" requirement.
 */
export type QualityTier = "frontier" | "good_enough" | "cheapest_that_works" | "not_suitable";

export type TierPlacement = {
  tier: QualityTier;
  /** "benchmark" = placed by a task score; "judgment" = no task benchmark, or capped; reason in evidence. */
  basis: "benchmark" | "judgment";
  /** The numbers (or the reasoning) behind the placement. */
  evidence: string;
  sourceUrl: string;
};

export const TIERS_CHECKED_ON = "2026-12-20";

const AA_LEADERBOARD = "https://artificialanalysis.ai/leaderboards/models";
const AA_FRONTIERCODE = "https://artificialanalysis.ai/evaluations/frontiercode-2-0";
const AA_TERMINAL_BENCH = "https://artificialanalysis.ai/evaluations/terminalbench-4-1";
const AA_AUTOMATIONBENCH = "https://artificialanalysis.ai/evaluations/automationbench-aa";
const AA_LCR = "https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning";
const AA_IFBENCH = "https://artificialanalysis.ai/evaluations/ifbench";
const LMARENA_TEXT = "https://arena.ai/leaderboard/text";

export const TIERS: Record<TaskType, Record<string, TierPlacement>> = {
  chat: {
    "Claude Fable 5.2": {
      tier: "frontier",
      basis: "benchmark",
      evidence: "LMArena Text rank 6 of 430, score 1,507",
      sourceUrl: LMARENA_TEXT,
    },
    "Claude Sonnet 5.5": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: no LMArena score, so placed by general ability (Intelligence Index v5.1 52.0)",
      sourceUrl: AA_LEADERBOARD,
    },
    "Claude Haiku 5.5": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: no LMArena score, so placed by general ability (Intelligence Index v5.1 34.1). Capped: no chat benchmark supports good_enough for this smallest model (its score alone would give good_enough)",
      sourceUrl: AA_LEADERBOARD,
    },
    "gpt-6.3-astra": {
      tier: "frontier",
      basis: "benchmark",
      evidence: "LMArena Text rank 1 of 430, score 1,549",
      sourceUrl: LMARENA_TEXT,
    },
    "gpt-6.2-sol": {
      tier: "frontier",
      basis: "judgment",
      evidence: "Judgment: no LMArena score, so placed by general ability (Intelligence Index v5.1 53.8)",
      sourceUrl: AA_LEADERBOARD,
    },
    "gpt-6-luna": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: no LMArena score, so placed by general ability (Intelligence Index v5.1 24.4)",
      sourceUrl: AA_LEADERBOARD,
    },
    "gemini-4-carbon": {
      tier: "frontier",
      basis: "benchmark",
      evidence: "LMArena Text rank 2 of 430, score 1,528",
      sourceUrl: LMARENA_TEXT,
    },
    "gemini-4-hydrogen": {
      tier: "frontier",
      basis: "benchmark",
      evidence: "LMArena Text rank 15 of 430, score 1,495",
      sourceUrl: LMARENA_TEXT,
    },
    "gemini-3.5-flash-lite": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: no LMArena score, so placed by general ability (Intelligence Index 11.7 on v5.0.2; no v5.1 score yet)",
      sourceUrl: AA_LEADERBOARD,
    },
    "Mistral Large 4": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: no LMArena score, so placed by general ability (Intelligence Index v5.1 24.4)",
      sourceUrl: AA_LEADERBOARD,
    },
    "Mistral Small 4": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: not on LMArena and Intelligence Index 4.3 on v5.0.2; no v5.1 score yet; IFBench instruction following 48.2% is enough for simple FAQ-style chat",
      sourceUrl: AA_IFBENCH,
    },
    "Ministral 3 (3B)": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: not on LMArena and no Intelligence Index score; IFBench instruction following 26.8% is enough for simple FAQ-style chat",
      sourceUrl: AA_IFBENCH,
    },
    "deepseek-v4-pro": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: LMArena Text score 1,458 (top is 1,549) but outside the top 15; above what its Intelligence Index (23.1 on v5.0.2) alone suggests",
      sourceUrl: LMARENA_TEXT,
    },
    "deepseek-flash": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: no LMArena score, so placed by general ability (Intelligence Index v5.1 37.7). Capped: no chat benchmark supports good_enough for this smallest model (its score alone would give good_enough)",
      sourceUrl: AA_LEADERBOARD,
    },
    "gpt-oss-120b": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: not on LMArena and Intelligence Index 3.8 on v5.0.2; no v5.1 score yet; IFBench instruction following 69.0% is enough for simple FAQ-style chat",
      sourceUrl: AA_IFBENCH,
    },
    "gpt-oss-20b": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: not on LMArena and no Intelligence Index score; IFBench instruction following 65.1% is enough for simple FAQ-style chat",
      sourceUrl: AA_IFBENCH,
    },
  },
  classification_extraction: {
    "Claude Fable 5.2": {
      tier: "frontier",
      basis: "judgment",
      evidence: "Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 61.6 tier",
      sourceUrl: AA_LEADERBOARD,
    },
    "Claude Sonnet 5.5": {
      tier: "frontier",
      basis: "judgment",
      evidence: "Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 52.0 tier",
      sourceUrl: AA_LEADERBOARD,
    },
    "Claude Haiku 5.5": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 34.1 tier. Capped: a smallest model is never frontier (its score alone would give frontier)",
      sourceUrl: AA_LEADERBOARD,
    },
    "gpt-6.3-astra": {
      tier: "frontier",
      basis: "judgment",
      evidence: "Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 61.5 tier",
      sourceUrl: AA_LEADERBOARD,
    },
    "gpt-6.2-sol": {
      tier: "frontier",
      basis: "judgment",
      evidence: "Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 53.8 tier",
      sourceUrl: AA_LEADERBOARD,
    },
    "gpt-6-luna": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 24.4 tier",
      sourceUrl: AA_LEADERBOARD,
    },
    "gemini-4-carbon": {
      tier: "frontier",
      basis: "judgment",
      evidence: "Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 55.1 tier",
      sourceUrl: AA_LEADERBOARD,
    },
    "gemini-4-hydrogen": {
      tier: "frontier",
      basis: "judgment",
      evidence: "Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 49.9 tier",
      sourceUrl: AA_LEADERBOARD,
    },
    "gemini-3.5-flash-lite": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index 11.7 on v5.0.2; no v5.1 score yet tier",
      sourceUrl: AA_LEADERBOARD,
    },
    "Mistral Large 4": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 24.4 tier",
      sourceUrl: AA_LEADERBOARD,
    },
    "Mistral Small 4": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: Intelligence Index 4.3 on v5.0.2; no v5.1 score yet; placed by IFBench instruction following 48.2% (good_enough at 60%+, cheapest_that_works at 25%+)",
      sourceUrl: AA_IFBENCH,
    },
    "Ministral 3 (3B)": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: no Intelligence Index score; placed by IFBench instruction following 26.8% (good_enough at 60%+, cheapest_that_works at 25%+)",
      sourceUrl: AA_IFBENCH,
    },
    "deepseek-v4-pro": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index 23.1 on v5.0.2; no v5.1 score yet tier",
      sourceUrl: AA_LEADERBOARD,
    },
    "deepseek-flash": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: no current benchmark for this task; short fixed-format output is easier than general reasoning, so one tier above its Intelligence Index v5.1 37.7 tier. Capped: a smallest model is never frontier (its score alone would give frontier)",
      sourceUrl: AA_LEADERBOARD,
    },
    "gpt-oss-120b": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: Intelligence Index 3.8 on v5.0.2; no v5.1 score yet; placed by IFBench instruction following 69.0% (good_enough at 60%+, cheapest_that_works at 25%+)",
      sourceUrl: AA_IFBENCH,
    },
    "gpt-oss-20b": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: no Intelligence Index score; placed by IFBench instruction following 65.1% (good_enough at 60%+, cheapest_that_works at 25%+)",
      sourceUrl: AA_IFBENCH,
    },
  },
  summarisation: {
    "Claude Fable 5.2": {
      tier: "frontier",
      basis: "judgment",
      evidence: "Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 83.3%",
      sourceUrl: AA_LCR,
    },
    "Claude Sonnet 5.5": {
      tier: "frontier",
      basis: "judgment",
      evidence: "Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 82.7%",
      sourceUrl: AA_LCR,
    },
    "Claude Haiku 5.5": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 82.7%. Capped: a smallest model is never frontier (its score alone would give frontier)",
      sourceUrl: AA_LCR,
    },
    "gpt-6.3-astra": {
      tier: "frontier",
      basis: "judgment",
      evidence: "Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 61.5)",
      sourceUrl: AA_LEADERBOARD,
    },
    "gpt-6.2-sol": {
      tier: "frontier",
      basis: "judgment",
      evidence: "Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 53.8)",
      sourceUrl: AA_LEADERBOARD,
    },
    "gpt-6-luna": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 83.3%. Capped: a smallest model is never frontier (its score alone would give frontier)",
      sourceUrl: AA_LCR,
    },
    "gemini-4-carbon": {
      tier: "frontier",
      basis: "judgment",
      evidence: "Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 55.1)",
      sourceUrl: AA_LEADERBOARD,
    },
    "gemini-4-hydrogen": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 49.9)",
      sourceUrl: AA_LEADERBOARD,
    },
    "gemini-3.5-flash-lite": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 76.0%. Capped: a smallest model is never frontier (its score alone would give frontier)",
      sourceUrl: AA_LCR,
    },
    "Mistral Large 4": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 24.4)",
      sourceUrl: AA_LEADERBOARD,
    },
    "Mistral Small 4": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 49.7%",
      sourceUrl: AA_LCR,
    },
    "Ministral 3 (3B)": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 17.0%",
      sourceUrl: AA_LCR,
    },
    "deepseek-v4-pro": {
      tier: "frontier",
      basis: "judgment",
      evidence: "Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 80.3%",
      sourceUrl: AA_LCR,
    },
    "deepseek-flash": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 37.7). Capped: no document-reading benchmark supports good_enough for this smallest model (its score alone would give good_enough)",
      sourceUrl: AA_LEADERBOARD,
    },
    "gpt-oss-120b": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 52.0%",
      sourceUrl: AA_LCR,
    },
    "gpt-oss-20b": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: no summarisation benchmark; long-document reading (AA-LCR) is the closest skill. AA-LCR 34.7%",
      sourceUrl: AA_LCR,
    },
  },
  code_generation: {
    "Claude Fable 5.2": {
      tier: "frontier",
      basis: "benchmark",
      evidence: "FrontierCode-AA 2.0 48.8%, Terminal-Bench 4.1 61.6% (average 55.2%)",
      sourceUrl: AA_FRONTIERCODE,
    },
    "Claude Sonnet 5.5": {
      tier: "frontier",
      basis: "benchmark",
      evidence: "FrontierCode-AA 2.0 41.9%, Terminal-Bench 4.1 65.2% (average 53.5%)",
      sourceUrl: AA_FRONTIERCODE,
    },
    "Claude Haiku 5.5": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "FrontierCode-AA 2.0 34.9%, Terminal-Bench 4.1 33.3% (average 34.1%). Capped: a smallest model is never good_enough for code (its score alone would give good_enough)",
      sourceUrl: AA_FRONTIERCODE,
    },
    "gpt-6.3-astra": {
      tier: "frontier",
      basis: "benchmark",
      evidence: "FrontierCode-AA 2.0 48.4%, Terminal-Bench 4.1 66.2% (average 57.3%)",
      sourceUrl: AA_FRONTIERCODE,
    },
    "gpt-6.2-sol": {
      tier: "frontier",
      basis: "benchmark",
      evidence: "FrontierCode-AA 2.0 44.4%, Terminal-Bench 4.1 60.1% (average 52.2%)",
      sourceUrl: AA_FRONTIERCODE,
    },
    "gpt-6-luna": {
      tier: "cheapest_that_works",
      basis: "benchmark",
      evidence: "FrontierCode-AA 2.0 25.2%, Terminal-Bench 4.1 12.6% (average 18.9%)",
      sourceUrl: AA_FRONTIERCODE,
    },
    "gemini-4-carbon": {
      tier: "frontier",
      basis: "benchmark",
      evidence: "FrontierCode-AA 2.0 40.6%, Terminal-Bench 4.1 66.2% (average 53.4%)",
      sourceUrl: AA_FRONTIERCODE,
    },
    "gemini-4-hydrogen": {
      tier: "good_enough",
      basis: "benchmark",
      evidence: "FrontierCode-AA 2.0 39.0%, Terminal-Bench 4.1 55.1% (average 47.0%)",
      sourceUrl: AA_FRONTIERCODE,
    },
    "gemini-3.5-flash-lite": {
      tier: "not_suitable",
      basis: "benchmark",
      evidence: "FrontierCode-AA 2.0 6.0%, Terminal-Bench 4.1 1.0% (average 3.5%)",
      sourceUrl: AA_FRONTIERCODE,
    },
    "Mistral Large 4": {
      tier: "cheapest_that_works",
      basis: "benchmark",
      evidence: "FrontierCode-AA 2.0 15.0%, Terminal-Bench 4.1 24.7% (average 19.9%)",
      sourceUrl: AA_FRONTIERCODE,
    },
    "Mistral Small 4": {
      tier: "not_suitable",
      basis: "benchmark",
      evidence: "FrontierCode-AA 2.0 0.0%, Terminal-Bench 4.1 0.0% (average 0.0%)",
      sourceUrl: AA_FRONTIERCODE,
    },
    "Ministral 3 (3B)": {
      tier: "not_suitable",
      basis: "benchmark",
      evidence: "No FrontierCode score; Terminal-Bench 4.1 0.0%",
      sourceUrl: AA_TERMINAL_BENCH,
    },
    "deepseek-v4-pro": {
      tier: "cheapest_that_works",
      basis: "benchmark",
      evidence: "FrontierCode-AA 2.0 17.1%, Terminal-Bench 4.1 14.1% (average 15.6%)",
      sourceUrl: AA_FRONTIERCODE,
    },
    "deepseek-flash": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "FrontierCode-AA 2.0 28.4%, Terminal-Bench 4.1 53.0% (average 40.7%). Capped: a smallest model is never good_enough for code (its score alone would give good_enough)",
      sourceUrl: AA_FRONTIERCODE,
    },
    "gpt-oss-120b": {
      tier: "not_suitable",
      basis: "benchmark",
      evidence: "FrontierCode-AA 2.0 0.0%, Terminal-Bench 4.1 0.0% (average 0.0%)",
      sourceUrl: AA_FRONTIERCODE,
    },
    "gpt-oss-20b": {
      tier: "not_suitable",
      basis: "benchmark",
      evidence: "No FrontierCode score; Terminal-Bench 4.1 0.0%",
      sourceUrl: AA_TERMINAL_BENCH,
    },
  },
  rag_qa: {
    "Claude Fable 5.2": {
      tier: "frontier",
      basis: "benchmark",
      evidence: "AA-LCR 83.3%",
      sourceUrl: AA_LCR,
    },
    "Claude Sonnet 5.5": {
      tier: "frontier",
      basis: "benchmark",
      evidence: "AA-LCR 82.7%",
      sourceUrl: AA_LCR,
    },
    "Claude Haiku 5.5": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "AA-LCR 82.7%. Capped: a smallest model is never frontier (its score alone would give frontier)",
      sourceUrl: AA_LCR,
    },
    "gpt-6.3-astra": {
      tier: "frontier",
      basis: "judgment",
      evidence: "Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 61.5)",
      sourceUrl: AA_LEADERBOARD,
    },
    "gpt-6.2-sol": {
      tier: "frontier",
      basis: "judgment",
      evidence: "Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 53.8)",
      sourceUrl: AA_LEADERBOARD,
    },
    "gpt-6-luna": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "AA-LCR 83.3%. Capped: a smallest model is never frontier (its score alone would give frontier)",
      sourceUrl: AA_LCR,
    },
    "gemini-4-carbon": {
      tier: "frontier",
      basis: "judgment",
      evidence: "Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 55.1)",
      sourceUrl: AA_LEADERBOARD,
    },
    "gemini-4-hydrogen": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 49.9)",
      sourceUrl: AA_LEADERBOARD,
    },
    "gemini-3.5-flash-lite": {
      tier: "good_enough",
      basis: "judgment",
      evidence: "AA-LCR 76.0%. Capped: a smallest model is never frontier (its score alone would give frontier)",
      sourceUrl: AA_LCR,
    },
    "Mistral Large 4": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 24.4)",
      sourceUrl: AA_LEADERBOARD,
    },
    "Mistral Small 4": {
      tier: "good_enough",
      basis: "benchmark",
      evidence: "AA-LCR 49.7%",
      sourceUrl: AA_LCR,
    },
    "Ministral 3 (3B)": {
      tier: "cheapest_that_works",
      basis: "benchmark",
      evidence: "AA-LCR 17.0%",
      sourceUrl: AA_LCR,
    },
    "deepseek-v4-pro": {
      tier: "frontier",
      basis: "benchmark",
      evidence: "AA-LCR 80.3%",
      sourceUrl: AA_LCR,
    },
    "deepseek-flash": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "Judgment: no AA-LCR score, so placed by general ability (Intelligence Index v5.1 37.7). Capped: no document-reading benchmark supports good_enough for this smallest model (its score alone would give good_enough)",
      sourceUrl: AA_LEADERBOARD,
    },
    "gpt-oss-120b": {
      tier: "good_enough",
      basis: "benchmark",
      evidence: "AA-LCR 52.0%",
      sourceUrl: AA_LCR,
    },
    "gpt-oss-20b": {
      tier: "cheapest_that_works",
      basis: "benchmark",
      evidence: "AA-LCR 34.7%",
      sourceUrl: AA_LCR,
    },
  },
  agentic: {
    "Claude Fable 5.2": {
      tier: "frontier",
      basis: "benchmark",
      evidence: "AutomationBench-AA v1.5 81.3%",
      sourceUrl: AA_AUTOMATIONBENCH,
    },
    "Claude Sonnet 5.5": {
      tier: "good_enough",
      basis: "benchmark",
      evidence: "AutomationBench-AA v1.5 69.3%",
      sourceUrl: AA_AUTOMATIONBENCH,
    },
    "Claude Haiku 5.5": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "AutomationBench-AA v1.5 45.9%. Capped: a smallest model is never good_enough for agentic work (its score alone would give good_enough)",
      sourceUrl: AA_AUTOMATIONBENCH,
    },
    "gpt-6.3-astra": {
      tier: "frontier",
      basis: "benchmark",
      evidence: "AutomationBench-AA v1.5 82.4%",
      sourceUrl: AA_AUTOMATIONBENCH,
    },
    "gpt-6.2-sol": {
      tier: "good_enough",
      basis: "benchmark",
      evidence: "AutomationBench-AA v1.5 68.9%",
      sourceUrl: AA_AUTOMATIONBENCH,
    },
    "gpt-6-luna": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "AutomationBench-AA v1.5 45.9%. Capped: a smallest model is never good_enough for agentic work (its score alone would give good_enough)",
      sourceUrl: AA_AUTOMATIONBENCH,
    },
    "gemini-4-carbon": {
      tier: "frontier",
      basis: "benchmark",
      evidence: "AutomationBench-AA v1.5 77.5%",
      sourceUrl: AA_AUTOMATIONBENCH,
    },
    "gemini-4-hydrogen": {
      tier: "frontier",
      basis: "benchmark",
      evidence: "AutomationBench-AA v1.5 85.4%",
      sourceUrl: AA_AUTOMATIONBENCH,
    },
    "gemini-3.5-flash-lite": {
      tier: "cheapest_that_works",
      basis: "benchmark",
      evidence: "AutomationBench-AA v1.5 34.1%",
      sourceUrl: AA_AUTOMATIONBENCH,
    },
    "Mistral Large 4": {
      tier: "good_enough",
      basis: "benchmark",
      evidence: "AutomationBench-AA v1.5 58.8%",
      sourceUrl: AA_AUTOMATIONBENCH,
    },
    "Mistral Small 4": {
      tier: "not_suitable",
      basis: "benchmark",
      evidence: "AutomationBench-AA v1.5 0.6%",
      sourceUrl: AA_AUTOMATIONBENCH,
    },
    "Ministral 3 (3B)": {
      tier: "not_suitable",
      basis: "benchmark",
      evidence: "AutomationBench-AA v1.0.6 0.7%; no v1.5 score yet",
      sourceUrl: AA_AUTOMATIONBENCH,
    },
    "deepseek-v4-pro": {
      tier: "good_enough",
      basis: "benchmark",
      evidence: "AutomationBench-AA v1.5 52.7%",
      sourceUrl: AA_AUTOMATIONBENCH,
    },
    "deepseek-flash": {
      tier: "cheapest_that_works",
      basis: "judgment",
      evidence: "AutomationBench-AA v1.5 75.8%. Capped: a smallest model is never good_enough for agentic work (its score alone would give frontier)",
      sourceUrl: AA_AUTOMATIONBENCH,
    },
    "gpt-oss-120b": {
      tier: "not_suitable",
      basis: "benchmark",
      evidence: "AutomationBench-AA v1.5 0.0%",
      sourceUrl: AA_AUTOMATIONBENCH,
    },
    "gpt-oss-20b": {
      tier: "not_suitable",
      basis: "benchmark",
      evidence: "AutomationBench-AA v1.0.6 0.2%; no v1.5 score yet",
      sourceUrl: AA_AUTOMATIONBENCH,
    },
  },
};

const TIER_RANK: Record<QualityTier, number> = {
  frontier: 3,
  good_enough: 2,
  cheapest_that_works: 1,
  not_suitable: 0,
};

const REQUIRED_RANK: Record<QualityRequirement, number> = {
  frontier: 3,
  good_enough: 2,
  cheapest: 1,
};

/** The tier of a model for a task type. Throws if the model has no placement. */
export function getTier(taskType: TaskType, model: string): QualityTier {
  const placement = TIERS[taskType][model];
  if (!placement) {
    throw new Error(`No quality tier for model "${model}" on task type "${taskType}".`);
  }
  return placement.tier;
}

/**
 * True when a tier is good enough for the user's requirement: equal or
 * better counts. frontier meets everything; good_enough meets good_enough
 * and cheapest; cheapest_that_works meets only cheapest; not_suitable
 * meets nothing.
 */
export function meetsRequirement(tier: QualityTier, requirement: QualityRequirement): boolean {
  return TIER_RANK[tier] >= REQUIRED_RANK[requirement];
}
