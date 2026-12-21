import { existsSync, mkdirSync, writeFileSync } from "fs";
import { getCurrentRunId, getRunMeta, indexPath, runPaths, type RunMeta, type RunPlaystyle } from "../lib/runs";
import { buildOverlaySnapshot, type DailyHours, type DailyRate } from "../lib/challenge-stats";

function usage(): never {
  console.error(
    'usage: bun run start-run <new-run-id> --league "<name>" --playstyle <hideout|gameplay> [--won-mirror]',
  );
  process.exit(1);
}

function parseArgs(argv: string[]) {
  const [newRunId, ...rest] = argv;
  if (!newRunId) usage();

  let league: string | undefined;
  let playstyle: string | undefined;
  let wonMirror = false;

  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg === "--league") league = rest[++i];
    else if (arg === "--playstyle") playstyle = rest[++i];
    else if (arg === "--won-mirror") wonMirror = true;
    else {
      console.error(`unknown argument: ${arg}`);
      usage();
    }
  }

  if (!league) {
    console.error('missing required --league "<name>"');
    usage();
  }

  if (playstyle !== "hideout" && playstyle !== "gameplay") {
    console.error('missing required --playstyle <hideout|gameplay>');
    usage();
  }

  return { newRunId, league, playstyle: playstyle as RunPlaystyle, wonMirror };
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function startRun() {
  const { newRunId, league, playstyle, wonMirror } = parseArgs(process.argv.slice(2));

  const newPaths = runPaths(newRunId);
  if (existsSync(newPaths.dir)) {
    console.error(`data/runs/${newRunId} already exists - refusing to overwrite`);
    process.exit(1);
  }

  const currentRunId = getCurrentRunId();
  const currentMeta = getRunMeta(currentRunId);
  const currentPaths = runPaths(currentRunId);

  const finishedMeta: RunMeta = {
    ...currentMeta,
    status: "finished",
    endDate: currentMeta.endDate ?? today(),
    wonMirror,
  };
  writeFileSync(currentPaths.meta, JSON.stringify(finishedMeta, null, 2) + "\n");

  mkdirSync(newPaths.dir, { recursive: true });

  const startDate = today();
  const newMeta: RunMeta = {
    id: newRunId,
    league,
    startDate,
    endDate: null,
    status: "active",
    wonMirror: null,
    playstyle,
  };

  const mirrorHistory: DailyRate[] = [];
  const farmerProgress: DailyRate[] = [{ date: startDate, rate: 0 }];
  const streamData: DailyHours[] = [];
  const overlaySnapshot = buildOverlaySnapshot(mirrorHistory, farmerProgress, streamData);

  writeFileSync(newPaths.meta, JSON.stringify(newMeta, null, 2) + "\n");
  writeFileSync(newPaths.mirrorHistory, JSON.stringify(mirrorHistory, null, 2) + "\n");
  writeFileSync(newPaths.farmerProgress, JSON.stringify(farmerProgress, null, 2) + "\n");
  writeFileSync(newPaths.streamData, JSON.stringify(streamData, null, 2) + "\n");
  writeFileSync(newPaths.overlayData, JSON.stringify(overlaySnapshot, null, 2) + "\n");

  writeFileSync(indexPath(), JSON.stringify({ currentRunId: newRunId }, null, 2) + "\n");

  console.log(
    `finished run ${currentRunId} (wonMirror: ${wonMirror}, endDate: ${finishedMeta.endDate})`,
  );
  console.log(`started run ${newRunId} (league: ${league}, playstyle: ${playstyle}, startDate: ${startDate})`);
  console.log("remember to git add/commit/push data/runs/** to publish this.");
  console.log("remember to reset the net worth cell in the Google Sheet to 0 for the new run.");
}

startRun();
