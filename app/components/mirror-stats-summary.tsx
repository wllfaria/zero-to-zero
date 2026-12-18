import { fmt } from "../lib/utils";
import { DailyDelta } from "../lib/stats";
import { StatsSummary, StatSummaryList } from "./stats-summary";

export type MirrorStatsSummaryProps = {
  mirrorDailyInflation: number;
  mirrorTotalIncrease: number;
  firstMirrorPrice: number;
  lastMirrorPrice: number;
  mirrorPctIncrease: number;
  biggestSingleDay: DailyDelta | null;
  since: string;
};

export const MirrorStatsSummary = ({
  mirrorDailyInflation,
  mirrorTotalIncrease,
  firstMirrorPrice,
  lastMirrorPrice,
  mirrorPctIncrease,
  biggestSingleDay,
  since,
}: MirrorStatsSummaryProps) => {
  const stats: StatSummaryList = [
    {
      key: "avgDailyInflation",
      label: "avg daily increase",
      value: `${mirrorDailyInflation.toFixed(0)}d`,
      sub: `per day since ${since}`,
    },
    {
      key: "totalInflation",
      label: "total increase",
      value: `${fmt(mirrorTotalIncrease)}`,
      sub: `${firstMirrorPrice}d → ${lastMirrorPrice}d`,
    },
    {
      key: "percentageIncrease",
      label: "% increase",
      value: `${mirrorPctIncrease.toFixed(0)}%`,
      sub: "since challenge start",
      roast: "ALERT buy mirrors chat",
    },
    {
      key: "biggestGap",
      label: "biggest gap in a day",
      value: biggestSingleDay ? `${fmt(biggestSingleDay.delta)}` : "—",
      sub: biggestSingleDay?.date ?? "not enough data yet",
      roast: "ALERT",
    },
  ];

  return <StatsSummary stats={stats} />;
};
