import { cache } from "react";
import { createReportStore, type Report } from "@/lib/reports/store";
import { getSql } from "@/lib/server/db";

/** Loads a report once per request, even though the page and its metadata both need it. */
export const loadReport = cache(async (id: string): Promise<Report | null> => {
  const sql = getSql();
  return sql ? createReportStore(sql).getReport(id) : null;
});
