import type { RunMeta } from "@/lib/runs";
import type { ChallengeStats } from "../lib/stats";
import { useEtaToMirrorRoast } from "../hooks/use-eta-to-mirror-roast";
import { StatusLine } from "./status-line";
import { SectionLabel } from "./section-label";
import { StreamStatsSummary } from "./stream-stats-summary";
import { MirrorStatsSummary } from "./mirror-stats-summary";
import { PriceChart } from "./price-chart";
import { DayBreakdown } from "./day-breakdown";

export type RunDashboardProps = {
  meta: RunMeta;
  stats: ChallengeStats;
};

const RunBanner = ({ meta }: { meta: RunMeta }) => {
  if (meta.status === "active") {
    return (
      <div className="border border-gray-200 px-4 py-3 font-mono text-xs uppercase tracking-wider text-gray-500 dark:border-gray-800 dark:text-gray-400">
        run started {meta.startDate}
      </div>
    );
  }

  if (meta.wonMirror) {
    return (
      <div className="border border-gray-900 bg-gray-900 px-4 py-3 font-mono text-xs uppercase tracking-wider text-white dark:border-gray-100 dark:bg-gray-100 dark:text-gray-900">
        mirror acquired — finished {meta.endDate}
      </div>
    );
  }

  return (
    <div className="border border-dashed border-gray-300 px-4 py-3 font-mono text-xs uppercase tracking-wider text-gray-500 dark:border-gray-700 dark:text-gray-400">
      run ended {meta.endDate} — no mirror
    </div>
  );
};

export const RunDashboard = ({ meta, stats }: RunDashboardProps) => {
  const {
    chartData,
    totalHours,
    totalStreams,
    avgHoursPerDay,
    currentNetWorth,
    divPerHour,
    firstMirrorPrice,
    lastMirrorPrice,
    mirrorDailyInflation,
    mirrorTotalIncrease,
    mirrorPctIncrease,
    biggestSingleDay,
    daysToMirror,
    divPerHourShortfall,
    divPerHourToWin30d,
  } = stats;

  const hasMirrorPrice = chartData.length > 0;
  // with one (or zero) days of history there's no trend to chart and no
  // breakdown worth showing
  const hasHistory = chartData.length > 1;

  const { roast } = useEtaToMirrorRoast({
    daysToMirror,
    divPerHourShortfall,
    divPerHourToWin: divPerHourToWin30d,
    mirrorDailyInflation,
  });

  return (
    <>
      <RunBanner meta={meta} />

      <StatusLine
        netWorth={currentNetWorth}
        mirrorPrice={lastMirrorPrice}
        hasMirrorPrice={hasMirrorPrice}
        daysToMirror={daysToMirror}
        etaCaption={hasMirrorPrice ? roast : undefined}
      />

      <div>
        <SectionLabel>stream stats</SectionLabel>
        <div className="mt-3">
          <StreamStatsSummary
            totalHours={totalHours}
            totalStreams={totalStreams}
            avgDailyHours={avgHoursPerDay}
            divPerHour={divPerHour}
            currentNetWorth={currentNetWorth}
          />
        </div>
      </div>

      {hasHistory && (
        <>
          <div>
            <SectionLabel>mirror price vs. farmer net worth</SectionLabel>
            <div className="mt-3">
              <PriceChart data={chartData} />
            </div>
          </div>

          <div>
            <SectionLabel>mirror inflation</SectionLabel>
            <div className="mt-3">
              <MirrorStatsSummary
                mirrorDailyInflation={mirrorDailyInflation}
                mirrorTotalIncrease={mirrorTotalIncrease}
                firstMirrorPrice={firstMirrorPrice}
                lastMirrorPrice={lastMirrorPrice}
                mirrorPctIncrease={mirrorPctIncrease}
                biggestSingleDay={biggestSingleDay}
                since={meta.startDate}
              />
            </div>
          </div>

          <DayBreakdown data={chartData} />
        </>
      )}
    </>
  );
};
