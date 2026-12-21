import { useEffect, useState } from "react";

// 1 minute
const POLL_INTERVAL_MS = 1 * 60 * 1000;

// dev-only: open /overlay?mock=1 to randomize netWorth every few seconds in
// place, so text/color transitions can be watched without editing the sheet.
const MOCK_INTERVAL_MS = 3 * 1000;

export type OverlayData = {
  updatedAt: string;
  netWorth: number;
  mirrorPrice: number;
  mirrorPriceDelta: number;
  mirrorDailyInflation: number;
  daysToMirror: number | null;
};

async function fetchOverlayData(): Promise<OverlayData> {
  const res = await fetch("/api/overlay", { cache: "no-store" });
  if (!res.ok) throw new Error(`request failed with ${res.status}`);
  return res.json();
}

function isMockMode(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("mock") === "1";
}

export function useOverlayData() {
  const [data, setData] = useState<OverlayData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const overlayData = await fetchOverlayData();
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

    if (isMockMode()) {
      const interval = setInterval(() => {
        setData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            netWorth: Math.round(Math.random() * prev.mirrorPrice * 1.1),
            updatedAt: new Date().toISOString(),
          };
        });
      }, MOCK_INTERVAL_MS);

      return () => {
        cancelled = true;
        clearInterval(interval);
      };
    }

    const interval = setInterval(fetchData, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return { data, error };
}
