// What the report and lead endpoints accept. Shared by the browser and the
// server, so nothing secret belongs here.
import { z } from "zod";
import { PRICES } from "../pricing/prices";
import { WorkloadLineSchema } from "../types";

export const MAX_REPORT_LINES = 20;

export const SPEND_BANDS = [
  "Under $1,000",
  "$1,000 to $10,000",
  "$10,000 to $50,000",
  "Over $50,000",
] as const;

export const SaveReportSchema = z.object({
  lines: z
    .array(
      WorkloadLineSchema.refine(
        (l) => PRICES.some((p) => p.provider === l.provider && p.model === l.model),
        { message: "Model is not in the pricing table" },
      ),
    )
    .min(1)
    .max(MAX_REPORT_LINES),
});

const optionalText = z
  .string()
  .trim()
  .max(100)
  .optional()
  .transform((text) => text || null);

export const REPORT_ID = /^[\w-]{12}$/;

export const LeadSchema = z.object({
  reportId: z.string().regex(REPORT_ID),
  email: z.string().trim().max(254).pipe(z.email()),
  company: optionalText,
  role: optionalText,
  spendBand: z.enum(SPEND_BANDS).nullish().default(null),
  wantsCall: z.boolean().default(false),
  priceAlerts: z.boolean().default(false),
  /** A field people can't see. Only bots fill it in. */
  website: z.string().max(200).default(""),
});

export type Lead = Omit<z.output<typeof LeadSchema>, "website">;
