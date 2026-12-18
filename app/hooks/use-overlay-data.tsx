import { useEffect, useState } from "react";

const RAW_BASE = "https://raw.githubusercontent.com/wllfaria/zero-to-zero/main/data/runs";

// 2 minutes
const POLL_INTERVAL_MS = 2 * 60 * 1000;

export type OverlayData = {
  updatedAt: string;
  netWorth: number;
  mirrorPrice: number;
  mirrorPriceDelta: number;
  mirrorDailyInflation: number;
  daysToMirror: number | null;
};

async function fetchNoCache<T>(url: string): Promise<T> {
  // cache-bust: raw.githubusercontent.com serves stale content for a few minutes otherwise
  const res = await fetch(`${url}?t=${Date.now()}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`request failed with ${res.status}`);
  return res.json();
}

export function useOverlayData() {
  const [data, setData] = useState<OverlayData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const { currentRunId } = await fetchNoCache<{ currentRunId: string }>(
          `${RAW_BASE}/index.json`,
        );
        const overlayData = await fetchNoCache<OverlayData>(
          `${RAW_BASE}/${currentRunId}/overlay-data.json`,
        );
        if (!cancelled) {
          setData(overlayData);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "unknown error");
        }
      }
    };

    fetchData();
    const interval = setInterval(fetchData, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return { data, error };
}
