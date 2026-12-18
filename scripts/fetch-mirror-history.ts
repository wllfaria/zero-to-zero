import { readFileSync, writeFileSync } from "fs";
import { getCurrentRunId, getRunMeta, runPaths } from "../lib/runs";
import { buildOverlaySnapshot, type DailyRate } from "../lib/challenge-stats";

type NinjaPricePoint = {
  timestamp: string;
  rate: number;
  volumePrimaryValue: number;
};

type NinjaPair = {
  id: string;
  rate: number;
  volumePrimaryValue: number;
  history: NinjaPricePoint[];
};

type NinjaMirrorHistoryResponse = {
  item: unknown;
  pairs: NinjaPair[];
};

function lastByDay(history: NinjaPricePoint[]): DailyRate[] {
  const byDay = new Map<string, NinjaPricePoint>();

  for (const point of history) {
    const date = point.timestamp.slice(0, 10);
    const existing = byDay.get(date);
    if (!existing || point.timestamp > existing.timestamp) {
      byDay.set(date, point);
    }
  }

  return Array.from(byDay.entries())
    .map(([date, point]) => ({ date, rate: Math.round(point.rate) }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function updateOverlayData(runId: string, mirrorHistory: DailyRate[]) {
  const paths = runPaths(runId);
  const farmerProgress: DailyRate[] = JSON.parse(
    readFileSync(paths.farmerProgress, "utf-8"),
  );
  const streamData = JSON.parse(readFileSync(paths.streamData, "utf-8"));

  const snapshot = buildOverlaySnapshot(mirrorHistory, farmerProgress, streamData);
  writeFileSync(paths.overlayData, JSON.stringify(snapshot, null, 2) + "\n");
  console.log(
    `[${runId}] overlay data updated: net worth ${snapshot.netWorth}d, mirror ${snapshot.mirrorPrice}d, ETA ${
      snapshot.daysToMirror === 0 ? "WE GOT IT" : (snapshot.daysToMirror ?? "cooked")
    }`,
  );
}

async function fetchNinjaHistory() {
  const runId = getCurrentRunId();
  const meta = getRunMeta(runId);
  const paths = runPaths(runId);

  const apiUrl = `https://poe.ninja/poe2/api/economy/exchange/current/details?league=${encodeURIComponent(meta.league)}&type=Currency&id=mirror-of-kalandra`;

  try {
    const response = await fetch(apiUrl);
    const data: NinjaMirrorHistoryResponse = await response.json();
    const divinePriceHistory = data.pairs[0].history;

    const daily = lastByDay(divinePriceHistory).filter(
      (d) => d.date >= meta.startDate,
    );
    const latestDay = daily[daily.length - 1];
    if (!latestDay) {
      throw new Error(
        `no poe.ninja price points on/after ${meta.startDate} (run ${runId})`,
      );
    }

    const existingHistory: DailyRate[] = JSON.parse(
      readFileSync(paths.mirrorHistory, "utf-8"),
    );
    const withoutLatestDay = existingHistory.filter(
      (d) => d.date !== latestDay.date,
    );
    const mirrorHistory = [...withoutLatestDay, latestDay].sort((a, b) =>
      a.date.localeCompare(b.date),
    );

    writeFileSync(paths.mirrorHistory, JSON.stringify(mirrorHistory, null, 2) + "\n");
    console.log(
      `[${runId}] added ${latestDay.date} (${latestDay.rate}d) to mirror history`,
    );

    updateOverlayData(runId, mirrorHistory);
  } catch (err) {
    console.error("failed to fetch ninja mirror price history", err);
    process.exit(1);
  }
}

fetchNinjaHistory();
