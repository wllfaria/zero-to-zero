import { StatsSummary, StatSummaryList } from "./stats-summary";

export type StreamStatsSummaryProps = {
  totalHours: number;
  totalStreams: number;
  avgDailyHours: number;
  divPerHour: number;
  currentNetWorth: number;
};

export const StreamStatsSummary = ({
  totalHours,
  totalStreams,
  avgDailyHours,
  divPerHour,
  currentNetWorth,
}: StreamStatsSummaryProps) => {
  const stats: StatSummaryList = [
    {
      key: "hoursStreamed",
      label: "total hours in prison",
      value: `${totalHours.toFixed(1)}h`,
      sub: `across ${totalStreams} streams`,
      roast: "rookie numbers",
    },
    {
      key: "avgDailyPlaytime",
      label: "avg playtime per day",
      value: `${avgDailyHours.toFixed(1)}h`,
      sub: "just like the average player",
    },
    {
      key: "divPerHour",
      label: "div / hour",
      value: `${divPerHour.toFixed(1)}d`,
      sub: `${currentNetWorth}d nw / time streamed`,
      roast: "hideout warrior DIESOFCRINGE",
    },
  ];

  return <StatsSummary stats={stats} />;
};
