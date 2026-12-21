"use client";

import { useEffect } from "react";
import NumberFlow from "@number-flow/react";
import { useOverlayData } from "../hooks/use-overlay-data";
import { useBuildIdReload } from "../hooks/use-build-id-reload";
import { fmt } from "../lib/utils";

function netWorthColor(progressPct: number): string {
  if (progressPct < 25) return "#f1f5f9";
  if (progressPct < 50) return "#22d3ee";
  if (progressPct < 75) return "#facc15";
  return "#e879f9";
}

function netWorthGlow(color: string): string {
  return `drop-shadow(0 0 8px ${color}) drop-shadow(0 0 20px ${color})`;
}

function netWorthBorderColor(color: string): string {
  return `${color}66`; // ~40% alpha, matches the old border-*/40 utility
}

function netWorthBoxShadow(color: string): string {
  return `0px 0px 13px -4px ${color}`;
}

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

  const netWorthHue = netWorthColor(progressPct);

  return (
    <div
      className="inline-flex flex-col rounded-lg border-2 bg-black font-mono text-white transition-[border-color,box-shadow] duration-700"
      style={{
        borderColor: netWorthBorderColor(netWorthHue),
        boxShadow: netWorthBoxShadow(netWorthHue),
      }}
    >
      <div className="flex gap-6 px-4 py-3">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-white/50">net worth</div>
          <div
            className="mt-1 flex w-[7ch] items-center text-2xl font-semibold tabular-nums transition-[color,filter] duration-700"
            style={{
              color: netWorthHue,
              filter: netWorthGlow(netWorthHue),
            }}
          >
            <NumberFlow value={data.netWorth} />d
          </div>
        </div>
        <Cell label="mirror price" value={fmt(data.mirrorPrice)} delta={delta} />
      </div>

      <div className="px-4 pb-3">
        <div className="h-1.5 w-60 bg-white/10">
          {progressPct > 0 && (
            <div
              className="h-full transition-[width] duration-700 ease-out"
              style={{
                width: `${progressPct}%`,
                backgroundImage: `linear-gradient(to right, #ffffff, ${netWorthHue})`,
                backgroundSize: `${(100 / progressPct) * 100}% 100%`,
                backgroundPosition: "left",
              }}
            />
          )}
        </div>
        <div className="mt-1.5 text-[10px] uppercase tracking-widest text-white/50">
          <NumberFlow value={progressPct} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} />%
          {!mirrorAcquired && ` · mirror +${fmt(data.mirrorDailyInflation)}/day`}
        </div>
      </div>
    </div>
  );
}
