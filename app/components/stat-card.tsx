export type StatCardProps = {
  label: string;
  value: string;
  sub?: string;
  roast?: string;
};

export const StatCard = ({ label, value, sub, roast }: StatCardProps) => {
  return (
    <div className="group relative flex flex-col gap-1 px-4 py-3">
      <span className="font-mono text-[10px] uppercase tracking-wider text-gray-500 dark:text-gray-400">
        {label}
      </span>
      <span className="font-mono text-xl font-semibold tabular-nums text-gray-900 dark:text-gray-50">
        {value}
      </span>
      {sub && (
        <span className="text-xs text-gray-400 dark:text-gray-500">{sub}</span>
      )}
      {roast && (
        <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap border border-gray-900 bg-gray-900 px-3 py-1.5 font-mono text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100 dark:border-gray-100 dark:bg-gray-100 dark:text-gray-900">
          {roast}
        </div>
      )}
    </div>
  );
};
