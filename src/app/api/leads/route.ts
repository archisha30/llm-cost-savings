import { handleSaveLead } from "@/lib/reports/handlers";
import { createReportStore } from "@/lib/reports/store";
import { getSql } from "@/lib/server/db";
import { createEmailSender } from "@/lib/server/email";
import { siteUrl } from "@/lib/server/site-url";

export async function POST(request: Request) {
  const sql = getSql();
  return handleSaveLead(request, {
    store: sql && createReportStore(sql),
    sendEmail: createEmailSender(),
    siteUrl: siteUrl(),
  });
}
