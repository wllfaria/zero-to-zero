import { getCurrentRunId, getRunRawData } from "@/lib/runs";
import { buildOverlaySnapshot, type DailyRate } from "@/lib/challenge-stats";

export const dynamic = "force-dynamic";

async function fetchLiveNetWorth(): Promise<number | null> {
  const apiKey = process.env.GOOGLE_SHEETS_API_KEY;
  const sheetId = process.env.GOOGLE_SHEETS_ID;
  const range = process.env.GOOGLE_SHEETS_RANGE;
  if (!apiKey || !sheetId || !range) return null;

  try {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${encodeURIComponent(range)}?key=${apiKey}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;

    const data: { values?: string[][] } = await res.json();
    const rate = Number(data.values?.[0]?.[0]);
    return Number.isFinite(rate) && rate >= 0 ? rate : null;
  } catch {
    return null;
  }
}

function withLiveRate(progress: DailyRate[], rate: number): DailyRate[] {
  const date = new Date().toISOString().slice(0, 10);
  const last = progress[progress.length - 1];
  return last?.date === date
    ? [...progress.slice(0, -1), { date, rate }]
    : [...progress, { date, rate }];
}

export async function GET() {
  const runId = getCurrentRunId();
  const { mirrorHistory, farmerProgress, streamData } = getRunRawData(runId);

  const liveNetWorth = await fetchLiveNetWorth();
  const effectiveProgress =
    liveNetWorth == null ? farmerProgress : withLiveRate(farmerProgress, liveNetWorth);

  const snapshot = buildOverlaySnapshot(mirrorHistory, effectiveProgress, streamData);

  return Response.json(snapshot, { headers: { "Cache-Control": "no-store" } });
}
