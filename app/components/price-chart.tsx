"use client";

import { useEffect, useRef, useState } from "react";
import { fmt } from "../lib/utils";
import type { ChartDataPoint } from "../lib/stats";

const WIDTH = 1000;
const HEIGHT = 320;
const PAD_LEFT = 56;
const PAD_RIGHT = 12;
const PAD_TOP = 16;
const PAD_BOTTOM = 28;
const GRID_ROWS = 4;

export type PriceChartProps = {
  data: ChartDataPoint[];
};

function buildScales(data: ChartDataPoint[]) {
  const values: number[] = [];
  for (const d of data) {
    values.push(d["Mirror (divines)"]);
    if (d.Farmer != null) values.push(d.Farmer);
  }

  const min = Math.min(0, ...values);
  const max = Math.max(1, ...values);
  const span = max - min || 1;

  const innerW = WIDTH - PAD_LEFT - PAD_RIGHT;
  const innerH = HEIGHT - PAD_TOP - PAD_BOTTOM;

  const x = (i: number) =>
    PAD_LEFT + (data.length > 1 ? (i / (data.length - 1)) * innerW : innerW / 2);
  const y = (v: number) => PAD_TOP + innerH - ((v - min) / span) * innerH;

  return { x, y, min, max };
}

function buildLinePath(
  data: ChartDataPoint[],
  x: (i: number) => number,
  y: (v: number) => number,
  pick: (d: ChartDataPoint) => number | null,
) {
  const segments: string[] = [];
  let current: string | null = null;

  data.forEach((d, i) => {
    const v = pick(d);
    if (v == null) {
      if (current) segments.push(current);
      current = null;
      return;
    }
    const point = `${x(i).toFixed(1)},${y(v).toFixed(1)}`;
    current = current ? `${current} L ${point}` : `M ${point}`;
  });

  if (current) segments.push(current);
  return segments;
}

function pickLabelIndices(n: number) {
  if (n <= 6) return Array.from({ length: n }, (_, i) => i);
  const count = 6;
  return Array.from({ length: count }, (_, i) => Math.round((i * (n - 1)) / (count - 1)));
}

export const PriceChart = ({ data }: PriceChartProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const drawnRefs = useRef<(SVGPathElement | null)[]>([]);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  useEffect(() => {
    drawnRefs.current.forEach((path) => {
      if (!path) return;
      const length = path.getTotalLength();
      path.style.transition = "none";
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = `${length}`;
      path.getBoundingClientRect();
      path.style.transition = "stroke-dashoffset 600ms linear";
      path.style.strokeDashoffset = "0";
    });
  }, [data]);

  if (data.length === 0) return null;

  const { x, y, min, max } = buildScales(data);
  const mirrorSegments = buildLinePath(data, x, y, (d) => d["Mirror (divines)"]);
  const farmerSegments = buildLinePath(data, x, y, (d) => d.Farmer);
  const labelIndices = pickLabelIndices(data.length);
  const gridValues = Array.from(
    { length: GRID_ROWS + 1 },
    (_, i) => min + ((max - min) * i) / GRID_ROWS,
  );

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const fraction = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setHoverIndex(Math.round(fraction * (data.length - 1)));
  };

  const hover = hoverIndex != null ? data[hoverIndex] : null;

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        className="h-80 w-full touch-none select-none"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHoverIndex(null)}
      >
        {gridValues.map((v, i) => (
          <g key={`row-${i}`}>
            <line
              x1={PAD_LEFT}
              x2={WIDTH - PAD_RIGHT}
              y1={y(v)}
              y2={y(v)}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              className="stroke-gray-200 dark:stroke-gray-800"
            />
            <text
              x={PAD_LEFT - 8}
              y={y(v)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-gray-400 font-mono text-[10px] dark:fill-gray-600"
            >
              {fmt(Math.round(v))}
            </text>
          </g>
        ))}

        {labelIndices.map((i) => (
          <g key={`col-${i}`}>
            <line
              x1={x(i)}
              x2={x(i)}
              y1={PAD_TOP}
              y2={HEIGHT - PAD_BOTTOM}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              className="stroke-gray-100 dark:stroke-gray-900"
            />
            <text
              x={x(i)}
              y={HEIGHT - 6}
              textAnchor="middle"
              className="fill-gray-400 font-mono text-[10px] uppercase tracking-wider dark:fill-gray-600"
            >
              {data[i].date.slice(5)}
            </text>
          </g>
        ))}

        {farmerSegments.map((d, i) => (
          <path
            key={`farmer-${i}`}
            d={d}
            fill="none"
            strokeWidth={1.5}
            strokeDasharray="4 3"
            vectorEffect="non-scaling-stroke"
            className="animate-[fadeIn_500ms_ease-out] stroke-gray-500 dark:stroke-gray-400"
          />
        ))}

        {mirrorSegments.map((d, i) => (
          <path
            key={`mirror-${i}`}
            ref={(el) => {
              drawnRefs.current[i] = el;
            }}
            d={d}
            fill="none"
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
            className="stroke-gray-900 dark:stroke-gray-100"
          />
        ))}

        {hover && hoverIndex != null && (
          <g className="animate-[fadeIn_120ms_ease-out]">
            <line
              x1={x(hoverIndex)}
              x2={x(hoverIndex)}
              y1={PAD_TOP}
              y2={HEIGHT - PAD_BOTTOM}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              className="stroke-gray-400 dark:stroke-gray-500"
            />
            <circle
              cx={x(hoverIndex)}
              cy={y(hover["Mirror (divines)"])}
              r={3}
              className="fill-gray-900 dark:fill-gray-100"
            />
            {hover.Farmer != null && (
              <circle
                cx={x(hoverIndex)}
                cy={y(hover.Farmer)}
                r={3}
                className="fill-gray-500 dark:fill-gray-400"
              />
            )}
          </g>
        )}
      </svg>

      {hover && hoverIndex != null && (
        <div
          className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 whitespace-nowrap border border-gray-900 bg-white px-2 py-1 font-mono text-[11px] leading-tight dark:border-gray-100 dark:bg-black"
          style={{ left: `${(x(hoverIndex) / WIDTH) * 100}%` }}
        >
          <div className="text-gray-400 dark:text-gray-500">{hover.date}</div>
          <div className="text-gray-900 dark:text-gray-100">
            MIRROR {fmt(hover["Mirror (divines)"])}
          </div>
          {hover.Farmer != null && (
            <div className="text-gray-500 dark:text-gray-400">
              FARMER {fmt(hover.Farmer)}
            </div>
          )}
        </div>
      )}

      <div className="mt-3 flex items-center gap-4 font-mono text-[10px] uppercase tracking-wider text-gray-500 dark:text-gray-400">
        <span className="flex items-center gap-1.5">
          <svg width="14" height="2" aria-hidden>
            <line x1="0" y1="1" x2="14" y2="1" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          mirror
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="14" height="2" aria-hidden>
            <line
              x1="0"
              y1="1"
              x2="14"
              y2="1"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          </svg>
          farmer
        </span>
      </div>
    </div>
  );
};
