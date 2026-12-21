import { readFileSync, readdirSync, writeFileSync } from "fs";
import { join } from "path";
import {
  buildOverlaySnapshot,
  computeChallengeStats,
  type ChallengeStats,
  type DailyHours,
  type DailyRate,
} from "./challenge-stats";

const RUNS_DIR = join(process.cwd(), "data", "runs");

export type RunStatus = "active" | "finished";
export type RunPlaystyle = "hideout" | "gameplay";

export type RunMeta = {
  id: string;
  league: string;
  startDate: string;
  endDate: string | null;
  status: RunStatus;
  wonMirror: boolean | null;
  playstyle: RunPlaystyle;
};

export type RunIndex = {
  currentRunId: string;
};

export function runDir(id: string) {
  return join(RUNS_DIR, id);
}

export function runPaths(id: string) {
  const dir = runDir(id);
  return {
    dir,
    meta: join(dir, "meta.json"),
    mirrorHistory: join(dir, "mirror-history.json"),
    farmerProgress: join(dir, "farmer-progress.json"),
    streamData: join(dir, "farmer-stream-data.json"),
    overlayData: join(dir, "overlay-data.json"),
  };
}

export function indexPath() {
  return join(RUNS_DIR, "index.json");
}

export function getRunIndex(): RunIndex {
  return JSON.parse(readFileSync(indexPath(), "utf-8"));
}

export function getCurrentRunId(): string {
  return getRunIndex().currentRunId;
}

export function getRunMeta(id: string): RunMeta {
  return JSON.parse(readFileSync(runPaths(id).meta, "utf-8"));
}

export function listRuns(): RunMeta[] {
  return readdirSync(RUNS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => getRunMeta(entry.name))
    .sort((a, b) => b.startDate.localeCompare(a.startDate));
}

export function getRunRawData(id: string): {
  mirrorHistory: DailyRate[];
  farmerProgress: DailyRate[];
  streamData: DailyHours[];
} {
  const paths = runPaths(id);
  return {
    mirrorHistory: JSON.parse(readFileSync(paths.mirrorHistory, "utf-8")),
    farmerProgress: JSON.parse(readFileSync(paths.farmerProgress, "utf-8")),
    streamData: JSON.parse(readFileSync(paths.streamData, "utf-8")),
  };
}

export function getRunStats(id: string): ChallengeStats {
  const { mirrorHistory, farmerProgress, streamData } = getRunRawData(id);
  return computeChallengeStats(mirrorHistory, farmerProgress, streamData);
}

export function writeOverlaySnapshot(id: string) {
  const { mirrorHistory, farmerProgress, streamData } = getRunRawData(id);
  const snapshot = buildOverlaySnapshot(mirrorHistory, farmerProgress, streamData);
  writeFileSync(runPaths(id).overlayData, JSON.stringify(snapshot, null, 2) + "\n");
  return snapshot;
}
