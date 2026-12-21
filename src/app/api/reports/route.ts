import { handleSaveReport } from "@/lib/reports/handlers";
import { createReportStore } from "@/lib/reports/store";
import { getSql } from "@/lib/server/db";

export async function POST(request: Request) {
  const sql = getSql();
  return handleSaveReport(request, sql && createReportStore(sql));
}
