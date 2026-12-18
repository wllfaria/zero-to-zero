import { StatCard } from "./stat-card";

export type StatSummaryItem = {
  key: string;
  label: string;
  value: string;
  sub: string;
  roast?: string;
};

export type StatSummaryList = StatSummaryItem[];

export type StatsSummaryProps = {
  stats: StatSummaryList;
};

export const StatsSummary = ({ stats }: StatsSummaryProps) => {
  const columnClass =
    stats.length >= 4 ? "sm:grid-cols-4" : stats.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";

  return (
    <section
      className={`grid grid-cols-2 gap-px border border-gray-200 bg-gray-200 dark:border-gray-800 dark:bg-gray-800 ${columnClass}`}
    >
      {stats.map(({ key, label, value, sub, roast }) => (
        <div key={key} className="bg-white dark:bg-black">
          <StatCard label={label} value={value} sub={sub} roast={roast} />
        </div>
      ))}
    </section>
  );
};
