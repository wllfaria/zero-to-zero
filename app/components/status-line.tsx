import { fmt } from "../lib/utils";

export type StatusLineProps = {
  netWorth: number;
  mirrorPrice: number;
  hasMirrorPrice: boolean;
  daysToMirror: number;
  etaCaption?: string;
};

const Cell = ({
  label,
  value,
  invert,
  caption,
}: {
  label: string;
  value: string;
  invert?: boolean;
  caption?: string;
}) => (
  <div
    className={`px-2 py-3 sm:px-6 sm:py-5 ${
      invert ? "bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900" : ""
    }`}
  >
    <div
      className={`font-mono text-[9px] uppercase tracking-widest sm:text-[10px] ${
        invert ? "text-gray-300 dark:text-gray-600" : "text-gray-400 dark:text-gray-500"
      }`}
    >
      {label}
    </div>
    <div className="mt-1 font-mono text-lg font-semibold tabular-nums sm:text-3xl">{value}</div>
    {caption && (
      <div
        className={`mt-1 truncate text-[10px] sm:text-[11px] ${
          invert ? "text-gray-300 dark:text-gray-600" : "text-gray-400 dark:text-gray-500"
        }`}
      >
        {caption}
      </div>
    )}
  </div>
);

export const StatusLine = ({
  netWorth,
  mirrorPrice,
  hasMirrorPrice,
  daysToMirror,
  etaCaption,
}: StatusLineProps) => {
  const gap = hasMirrorPrice ? Math.max(mirrorPrice - netWorth, 0) : null;
  const gotIt = hasMirrorPrice && daysToMirror <= 0;
  const eta = !hasMirrorPrice
    ? "—"
    : gotIt
      ? "GOT IT"
      : daysToMirror === Infinity
        ? "COOKED"
        : `~${daysToMirror}D`;

  return (
    <div className="grid grid-cols-4 divide-x divide-gray-200 border border-gray-200 dark:divide-gray-800 dark:border-gray-800">
      <Cell label="net worth" value={fmt(netWorth)} />
      <Cell label="mirror price" value={hasMirrorPrice ? fmt(mirrorPrice) : "—"} />
      <Cell label="gap" value={gap == null ? "—" : fmt(gap)} />
      <Cell label="eta" value={eta} invert={gotIt} caption={etaCaption} />
    </div>
  );
};
