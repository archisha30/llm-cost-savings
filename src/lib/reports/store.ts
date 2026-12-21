// Reads and writes reports and leads.
import { randomBytes } from "node:crypto";
import type { WorkloadResult } from "../engine/optimize";
import type { Sql } from "../server/db";
import { allowRequest } from "../server/limits";
import type { WorkloadLine } from "../types";
import { REPORT_ID, type Lead } from "./schema";

export type Report = { lines: WorkloadLine[]; result: WorkloadResult };

/** Everything the endpoints need from storage, so tests can use a fake. */
export interface ReportStore {
  allowRequest(scope: "report" | "lead", ip: string, maxPerHour: number): Promise<boolean>;
  saveReport(report: Report): Promise<string>;
  getReport(id: string): Promise<Report | null>;
  saveLead(lead: Lead): Promise<void>;
}

export function createReportStore(sql: Sql): ReportStore {
  return {
    allowRequest: (scope, ip, maxPerHour) => allowRequest(sql, scope, ip, maxPerHour),

    async saveReport({ lines, result }) {
      // Random, so nobody can find other people's reports by counting up.
      const id = randomBytes(9).toString("base64url");
      // The result is saved too: a shared report keeps its numbers when prices change.
      await sql`INSERT INTO reports (id, lines, result)
        VALUES (${id}, ${JSON.stringify(lines)}::jsonb, ${JSON.stringify(result)}::jsonb)`;
      return id;
    },

    async getReport(id) {
      if (!REPORT_ID.test(id)) return null;
      const rows = await sql`SELECT lines, result FROM reports WHERE id = ${id}`;
      return (rows[0] as Report | undefined) ?? null;
    },

    async saveLead(lead) {
      await sql`INSERT INTO leads
        (report_id, email, company, role, spend_band, wants_call, price_alerts)
        VALUES (${lead.reportId}, ${lead.email}, ${lead.company}, ${lead.role},
                ${lead.spendBand}, ${lead.wantsCall}, ${lead.priceAlerts})`;
    },
  };
}
