// The logic behind POST /api/reports and POST /api/leads. Everything they
// depend on is passed in, so tests need no database or email account.
import { optimizeWorkload } from "../engine/optimize";
import type { SendEmail } from "../server/email";
import { clientIp } from "../server/limits";
import { LeadSchema, MAX_REPORT_LINES, SaveReportSchema } from "./schema";
import type { ReportStore } from "./store";

const REPORTS_PER_HOUR = 20;
const LEADS_PER_HOUR = 5;

const fail = (status: number, message: string) => Response.json({ error: { message } }, { status });
const NO_DATABASE = () => fail(503, "Saving reports is switched off right now.");
const TOO_MANY = () => fail(429, "Too many requests from your network. Try again in an hour.");

/** Saves a report. The result is calculated here, so a caller can't publish made-up savings. */
export async function handleSaveReport(
  request: Request,
  store: ReportStore | null,
): Promise<Response> {
  if (!store) return NO_DATABASE();
  const input = SaveReportSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return fail(400, `Send 1 to ${MAX_REPORT_LINES} valid workloads.`);
  if (!(await store.allowRequest("report", clientIp(request), REPORTS_PER_HOUR))) return TOO_MANY();

  const { lines } = input.data;
  const id = await store.saveReport({ lines, result: optimizeWorkload(lines) });
  return Response.json({ id });
}

/** Saves an email address against a report and sends the link. */
export async function handleSaveLead(
  request: Request,
  { store, sendEmail, siteUrl }: { store: ReportStore | null; sendEmail: SendEmail | null; siteUrl: string },
): Promise<Response> {
  if (!store) return NO_DATABASE();
  const input = LeadSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return fail(400, "Enter a valid email address.");
  const { website, ...lead } = input.data;
  // Pretend it worked, so a bot has no reason to try something else.
  if (website !== "") return Response.json({ emailed: false });
  if (!(await store.allowRequest("lead", clientIp(request), LEADS_PER_HOUR))) return TOO_MANY();

  const report = await store.getReport(lead.reportId);
  if (!report) return fail(404, "We couldn't find that report.");
  await store.saveLead(lead);

  let emailed = false;
  if (sendEmail) {
    try {
      await sendEmail({
        to: lead.email,
        url: `${siteUrl}/r/${lead.reportId}`,
        annualSavings: report.result.annual.savings,
      });
      emailed = true;
    } catch (error) {
      // The lead is already saved, so a failed email must not look like a failed save.
      console.error("Report email failed:", error);
    }
  }
  return Response.json({ emailed });
}
