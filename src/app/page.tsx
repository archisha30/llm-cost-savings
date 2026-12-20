import { Suspense } from "react";
import { connection } from "next/server";
import { WorkloadForm } from "@/components/workload-form";
import { getIntakeKey } from "@/lib/intake/config";

/** Reads the AI intake kill switch on every request, not once at build time. */
async function WorkloadFormWithIntake() {
  await connection();
  // Only this yes/no reaches the browser, never the key.
  return <WorkloadForm intakeEnabled={getIntakeKey() !== null} />;
}

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Rightsize</h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400">
          See what your LLM API workloads cost today and how much you could save. Add one workload
          for each kind of job you run.
        </p>
      </header>
      <Suspense fallback={<p>Loading the form…</p>}>
        <WorkloadFormWithIntake />
      </Suspense>
    </main>
  );
}
