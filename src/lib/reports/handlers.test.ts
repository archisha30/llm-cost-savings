import { describe, expect, it, vi } from "vitest";
import type { WorkloadLine } from "../types";
import { handleSaveLead, handleSaveReport } from "./handlers";
import type { Lead } from "./schema";
import type { Report, ReportStore } from "./store";

const ID = "abcdefghijkl";
const line: WorkloadLine = {
  provider: "Anthropic",
  model: "Claude Fable 5.2",
  requestsPerMonth: 40_000,
  avgInputTokens: 2000,
  avgOutputTokens: 300,
  taskType: "chat",
  qualityRequirement: "good_enough",
  cachedPrefixShare: 0,
  batchableShare: 0,
};

function fakeStore(allowed = true) {
  const reports = new Map<string, Report>();
  const leads: Lead[] = [];
  const store: ReportStore = {
    allowRequest: async () => allowed,
    saveReport: async (report) => (reports.set(ID, report), ID),
    getReport: async (id) => reports.get(id) ?? null,
    saveLead: async (lead) => void leads.push(lead),
  };
  return { store, reports, leads };
}

const post = (body: unknown) =>
  new Request("http://test/api", { method: "POST", body: JSON.stringify(body) });

describe("handleSaveReport", () => {
  it("calculates the result itself and ignores one sent by the caller", async () => {
    const { store, reports } = fakeStore();
    const response = await handleSaveReport(
      post({ lines: [line], result: { monthly: { savings: 1e9 } } }),
      store,
    );
    expect(await response.json()).toEqual({ id: ID });
    expect(reports.get(ID)?.result.monthly.baselineCost).toBe(1120);
  });

  it("rejects unknown models, empty reports and too many lines", async () => {
    const { store, reports } = fakeStore();
    for (const lines of [[], [{ ...line, model: "made-up" }], Array(21).fill(line)]) {
      expect((await handleSaveReport(post({ lines }), store)).status).toBe(400);
    }
    expect(reports.size).toBe(0);
  });

  it("returns 429 over the limit and 503 without a database", async () => {
    expect((await handleSaveReport(post({ lines: [line] }), fakeStore(false).store)).status).toBe(429);
    expect((await handleSaveReport(post({ lines: [line] }), null)).status).toBe(503);
  });
});

describe("handleSaveLead", () => {
  async function setup() {
    const fake = fakeStore();
    await handleSaveReport(post({ lines: [line] }), fake.store);
    const sendEmail = vi.fn(async () => {});
    return { ...fake, sendEmail, deps: { store: fake.store, sendEmail, siteUrl: "https://site" } };
  }

  it("saves the lead and emails the report link", async () => {
    const { leads, sendEmail, deps } = await setup();
    const response = await handleSaveLead(post({ reportId: ID, email: " a@example.com " }), deps);
    expect(await response.json()).toEqual({ emailed: true });
    expect(leads).toMatchObject([{ email: "a@example.com", company: null, wantsCall: false }]);
    expect(sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({ to: "a@example.com", url: `https://site/r/${ID}` }),
    );
  });

  it("keeps the email address and company out of the public report", async () => {
    const { reports, deps } = await setup();
    await handleSaveLead(post({ reportId: ID, email: "a@example.com", company: "Secret Co" }), deps);
    const publicReport = JSON.stringify(reports.get(ID));
    expect(publicReport).not.toContain("a@example.com");
    expect(publicReport).not.toContain("Secret Co");
  });

  it("still saves the lead when the email fails", async () => {
    const { leads, deps } = await setup();
    vi.spyOn(console, "error").mockImplementation(() => {});
    const sendEmail = async () => {
      throw new Error("down");
    };
    const response = await handleSaveLead(post({ reportId: ID, email: "a@example.com" }), {
      ...deps,
      sendEmail,
    });
    expect(await response.json()).toEqual({ emailed: false });
    expect(leads).toHaveLength(1);
  });

  it("rejects a bad email, an unknown report and a filled-in bot trap", async () => {
    const { leads, sendEmail, deps } = await setup();
    expect((await handleSaveLead(post({ reportId: ID, email: "nope" }), deps)).status).toBe(400);
    const unknown = { reportId: "zzzzzzzzzzzz", email: "a@example.com" };
    expect((await handleSaveLead(post(unknown), deps)).status).toBe(404);
    const bot = { reportId: ID, email: "a@example.com", website: "http://spam" };
    expect((await handleSaveLead(post(bot), deps)).status).toBe(200);
    expect(leads).toHaveLength(0);
    expect(sendEmail).not.toHaveBeenCalled();
  });
});
