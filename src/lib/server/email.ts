// Sends the report link through Resend. Server only: it needs the API key.
import { formatUsd } from "../results/format";

export type ReportEmail = { to: string; url: string; annualSavings: number };
export type SendEmail = (email: ReportEmail) => Promise<void>;

/** null when no key is set. The lead is still saved, and the page shows the link. */
export function createEmailSender(): SendEmail | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  // Resend's shared test address can only send to the account owner. Sending
  // to anyone else needs a verified domain in RESEND_FROM.
  const from = process.env.RESEND_FROM || "Rightsize <onboarding@resend.dev>";

  return async ({ to, url, annualSavings }) => {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(8_000),
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to,
        subject: "Your Rightsize report",
        text: `Your LLM cost report is ready.\n\nEstimated savings: ${formatUsd(annualSavings)} a year\n\nOpen it here: ${url}\n\nAnyone with this link can see the report, but not your email address.`,
      }),
    });
    if (!response.ok) throw new Error(`Resend returned HTTP ${response.status}`);
  };
}
