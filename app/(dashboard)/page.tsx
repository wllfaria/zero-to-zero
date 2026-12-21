import { Masthead } from "../components/masthead";
import { RunDashboard } from "../components/run-dashboard";
import { getCurrentRunId, getRunMeta, getRunStats } from "@/lib/runs";

export default function Home() {
  const runId = getCurrentRunId();
  const meta = getRunMeta(runId);
  const stats = getRunStats(runId);

  return (
    <>
      <Masthead meta={meta} />
      <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
        <main className="flex flex-1 w-full max-w-5xl flex-col gap-6 py-2 px-4 md:py-8 md:px-16 bg-white dark:bg-black">
          <RunDashboard meta={meta} stats={stats} />
        </main>
      </div>
    </>
  );
}
