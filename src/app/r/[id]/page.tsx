import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FOCUS_RING } from "@/components/line-fields";
import { ResultsView } from "@/components/results-view";
import { formatUsd } from "@/lib/results/format";
import { loadReport } from "./report";

export async function generateMetadata({ params }: PageProps<"/r/[id]">): Promise<Metadata> {
  const report = await loadReport((await params).id);
  if (!report) return { title: "Report not found | Rightsize" };
  const { annual } = report.result;
  const title =
    annual.savings > 0
      ? `This LLM bill could be ${formatUsd(annual.savings)} a year smaller`
      : "This LLM setup is already efficient";
  const description = "See the breakdown, then check your own LLM bill. Free, no login.";
  return {
    title: `${title} | Rightsize`,
    description,
    openGraph: { title, description, type: "website", siteName: "Rightsize" },
    twitter: { card: "summary_large_image", title, description },
  };
}

async function Report({ params }: Pick<PageProps<"/r/[id]">, "params">) {
  const report = await loadReport((await params).id);
  if (!report) notFound();
  return <ResultsView lines={report.lines} result={report.result} />;
}

export default function ReportPage({ params }: PageProps<"/r/[id]">) {
  const cta = (
    <Link
      href="/"
      className={`self-start rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 ${FOCUS_RING}`}
    >
      Check your own LLM bill
    </Link>
  );
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Shared Rightsize report</h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400">
          What someone&apos;s LLM workloads cost today, and what they could cost.
        </p>
        {cta}
      </header>
      <Suspense fallback={<p>Loading the report…</p>}>
        <Report params={params} />
      </Suspense>
    </main>
  );
}
