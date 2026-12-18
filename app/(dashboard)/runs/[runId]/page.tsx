import { notFound } from "next/navigation";
import { Masthead } from "../../../components/masthead";
import { RunDashboard } from "../../../components/run-dashboard";
import { listRuns, getRunMeta, getRunStats } from "@/lib/runs";

export function generateStaticParams() {
  return listRuns().map((run) => ({ runId: run.id }));
}

export default async function RunPage({
  params,
}: {
  params: Promise<{ runId: string }>;
}) {
  const { runId } = await params;

  let meta;
  try {
    meta = getRunMeta(runId);
  } catch {
    notFound();
  }
  const stats = getRunStats(runId);

  return (
    <>
      <Masthead meta={meta} />
      <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
        <main className="flex flex-1 w-full max-w-5xl flex-col gap-6 py-8 px-16 bg-white dark:bg-black">
          <RunDashboard meta={meta} stats={stats} />
        </main>
      </div>
    </>
  );
}
