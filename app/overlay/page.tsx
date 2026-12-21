"use client";

import { useEffect } from "react";
import { useOverlayData } from "../hooks/use-overlay-data";
import { useBuildIdReload } from "../hooks/use-build-id-reload";
import { fmt } from "../lib/utils";

const Cell = ({ label, value, delta }: { label: string; value: string; delta?: string }) => (
  <div>
    <div className="text-[10px] uppercase tracking-widest text-white/50">{label}</div>
    <div className="mt-1 flex items-center gap-1.5 text-2xl font-semibold tabular-nums">
      {value}
      {delta && <span className="text-xs font-normal text-white/50">{delta}</span>}
    </div>
  </div>
);

export default function Overlay() {
  const { data, error } = useOverlayData();
  useBuildIdReload();

  useEffect(() => {
    if (error) console.error("overlay data fetch failed:", error);
  }, [error]);

  if (!data) return null;

  const progressPct = Math.min(100, Math.max(0, (data.netWorth / data.mirrorPrice) * 100));
  const mirrorAcquired = data.daysToMirror != null && data.daysToMirror <= 0;
  const delta =
    data.mirrorPriceDelta === 0
      ? undefined
      : `${data.mirrorPriceDelta > 0 ? "▲" : "▼"} ${fmt(Math.abs(data.mirrorPriceDelta))}`;

  return (
    <div className="inline-flex flex-col border border-white/20 bg-black font-mono text-white">
      <div className="flex gap-6 px-4 py-3">
        <Cell label="net worth" value={fmt(data.netWorth)} />
        <Cell label="mirror price" value={fmt(data.mirrorPrice)} delta={delta} />
      </div>

      <div className="px-4 pb-3">
        <div className="h-1.5 w-60 bg-white/10">
          {progressPct > 0 && (
            <div
              className="h-full"
              style={{
                width: `${progressPct}%`,
                backgroundImage: "linear-gradient(to right, #ffffff, #10b981)",
                backgroundSize: `${(100 / progressPct) * 100}% 100%`,
                backgroundPosition: "left",
              }}
            />
          )}
        </div>
        <div className="mt-1.5 text-[10px] uppercase tracking-widest text-white/50">
          {progressPct.toFixed(1)}%
          {!mirrorAcquired && ` · mirror +${fmt(data.mirrorDailyInflation)}/day`}
        </div>
      </div>

      {mirrorAcquired && (
        <div className="bg-white px-4 py-2 text-center text-xs font-semibold uppercase tracking-widest text-black">
          we got it 🪞
        </div>
      )}
    </div>
  );
}
