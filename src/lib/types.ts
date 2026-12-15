import { z } from "zod";

export const TASK_TYPES = [
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic",
] as const;

export const QUALITY_REQUIREMENTS = [
  "frontier",
  "good_enough",
  "cheapest",
] as const;

export const TaskTypeSchema = z.enum(TASK_TYPES);
export const QualityRequirementSchema = z.enum(QUALITY_REQUIREMENTS);

/** A share of traffic, from 0 (none) to 1 (all). */
const ShareSchema = z.number().min(0).max(1);

/**
 * One line of a user's LLM workload: a single model used for a single kind
 * of task, with its monthly volume and average token counts.
 */
export const WorkloadLineSchema = z.object({
  provider: z.string().trim().min(1),
  model: z.string().trim().min(1),
  requestsPerMonth: z.number().int().nonnegative(),
  avgInputTokens: z.number().int().nonnegative(),
  avgOutputTokens: z.number().int().nonnegative(),
  taskType: TaskTypeSchema,
  qualityRequirement: QualityRequirementSchema,
  /** Share of input tokens that are a repeated prefix and could be cached. */
  cachedPrefixShare: ShareSchema,
  /** Share of requests that can wait for asynchronous batch processing. */
  batchableShare: ShareSchema,
});

export type TaskType = z.infer<typeof TaskTypeSchema>;
export type QualityRequirement = z.infer<typeof QualityRequirementSchema>;
export type WorkloadLine = z.infer<typeof WorkloadLineSchema>;
