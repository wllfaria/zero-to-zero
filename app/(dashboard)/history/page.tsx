import Link from "next/link";
import { Masthead } from "../../components/masthead";
import { SectionLabel } from "../../components/section-label";
import { listRuns, getCurrentRunId, getRunMeta } from "@/lib/runs";

const PLAYSTYLE_LABEL = {
  hideout: "hideout warrior",
  gameplay: "playing the game",
} as const;

export default function HistoryPage() {
  const runs = listRuns();
  const currentRunId = getCurrentRunId();
  const currentMeta = getRunMeta(currentRunId);

  return (
    <>
      <Masthead meta={currentMeta} />
      <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
        <main className="flex flex-1 w-full max-w-5xl flex-col gap-3 py-8 px-16 bg-white dark:bg-black">
          <SectionLabel>run history</SectionLabel>

          <div className="overflow-x-auto border border-gray-200 dark:border-gray-800">
            <table className="w-full font-mono text-xs">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-gray-400 dark:text-gray-500">
                  <th className="px-4 py-2 text-left font-medium">run</th>
                  <th className="px-4 py-2 text-left font-medium">style</th>
                  <th className="px-4 py-2 text-left font-medium">dates</th>
                  <th className="px-4 py-2 text-left font-medium">status</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => (
                  <tr
                    key={run.id}
                    className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-800/50 dark:hover:bg-gray-900/50"
                  >
                    <td className="px-4 py-2">
                      <Link
                        href={run.id === currentRunId ? "/" : `/runs/${run.id}`}
                        className="text-gray-900 underline decoration-gray-300 underline-offset-4 dark:text-gray-100 dark:decoration-gray-700"
                      >
                        {run.league}
                      </Link>
                    </td>
                    <td className="px-4 py-2 text-gray-500 dark:text-gray-400">
                      {PLAYSTYLE_LABEL[run.playstyle]}
                    </td>
                    <td className="px-4 py-2 text-gray-500 dark:text-gray-400">
                      {run.startDate} → {run.endDate ?? "ongoing"}
                    </td>
                    <td className="px-4 py-2 text-gray-500 dark:text-gray-400">
                      {run.status === "active"
                        ? "active"
                        : run.wonMirror
                          ? "got the mirror"
                          : "finished"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </>
  );
}
