import { ImageResponse } from "next/og";
import { formatUsd } from "@/lib/results/format";
import { loadReport } from "./report";

export const alt = "Rightsize report: LLM cost today, cost after, and annual savings";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The preview shown when a report link is posted on X, Slack or LinkedIn. */
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const report = await loadReport((await params).id);
  const saves = report !== null && report.result.annual.savings > 0;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "#0a0a0a",
        color: "#ededed",
      }}
    >
      <div style={{ display: "flex", fontSize: 40, color: "#60a5fa" }}>Rightsize</div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 44, color: "#a1a1aa" }}>
          {saves ? "This LLM bill could shrink by" : "LLM cost check"}
        </div>
        <div style={{ display: "flex", fontSize: saves ? 120 : 84 }}>
          {saves
            ? `${formatUsd(report.result.annual.savings)} / year`
            : report
              ? "Already efficient"
              : "How much could you save?"}
        </div>
      </div>
      <div style={{ display: "flex", fontSize: 36, color: "#a1a1aa" }}>
        {saves
          ? `${formatUsd(report.result.monthly.baselineCost)} a month today, ${formatUsd(report.result.monthly.finalCost)} after. What's yours?`
          : "Check your own LLM bill. Free, no login."}
      </div>
    </div>,
    size,
  );
}
