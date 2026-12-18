export type DailyRate = {
  date: string;
  rate: number;
};

export type DailyHours = {
  date: string;
  hoursStreamed: number;
};

export type DailyDelta = {
  date: string;
  delta: number;
};

export type ChartDataPoint = {
  date: string;
  "Mirror (divines)": number;
  Farmer: number | null;
};

export type ChallengeStats = {
  chartData: ChartDataPoint[];
  totalHours: number;
  totalStreams: number;
  avgHoursPerDay: number;
  currentNetWorth: number;
  divPerHour: number;
  firstMirrorPrice: number;
  lastMirrorPrice: number;
  mirrorDailyInflation: number;
  mirrorTotalIncrease: number;
  mirrorPctIncrease: number;
  biggestSingleDay: DailyDelta | null;
  // Infinity means "no eta can be computed yet" (no mirror history, or net
  // progress isn't positive) - never serialized directly, see buildOverlaySnapshot.
  daysToMirror: number;
  divPerHourShortfall: number;
  divPerHourToWin30d: number;
};

export function computeChallengeStats(
  mirrorHistory: DailyRate[],
  farmerProgress: DailyRate[],
  streamData: DailyHours[],
): ChallengeStats {
  const farmerMap = new Map(farmerProgress.map((e) => [e.date, e.rate]));

  const chartData: ChartDataPoint[] = mirrorHistory.map((entry) => ({
    date: entry.date,
    "Mirror (divines)": entry.rate,
    Farmer: farmerMap.get(entry.date) ?? null,
  }));

  const totalHours = streamData.reduce((sum, d) => sum + d.hoursStreamed, 0);
  const avgHoursPerDay = streamData.length > 0 ? totalHours / streamData.length : 0;
  const currentNetWorth =
    farmerProgress.length > 0 ? farmerProgress[farmerProgress.length - 1].rate : 0;
  const divPerHour = totalHours > 0 ? currentNetWorth / totalHours : 0;

  const hasMirrorHistory = mirrorHistory.length > 0;
  const firstMirrorPrice = hasMirrorHistory ? mirrorHistory[0].rate : 0;
  const lastMirrorPrice = hasMirrorHistory
    ? mirrorHistory[mirrorHistory.length - 1].rate
    : 0;
  const mirrorDailyInflation =
    mirrorHistory.length > 1
      ? (lastMirrorPrice - firstMirrorPrice) / (mirrorHistory.length - 1)
      : 0;
  const mirrorTotalIncrease = lastMirrorPrice - firstMirrorPrice;
  const mirrorPctIncrease =
    firstMirrorPrice > 0 ? (mirrorTotalIncrease / firstMirrorPrice) * 100 : 0;

  const dailyDeltas = mirrorHistory.slice(1).map((d, i) => ({
    date: d.date,
    delta: d.rate - mirrorHistory[i].rate,
  }));
  const biggestSingleDay =
    dailyDeltas.length > 0
      ? dailyDeltas.reduce((a, b) => (b.delta > a.delta ? b : a))
      : null;

  const farmerDailyEarnings = divPerHour * avgHoursPerDay;
  const netDailyProgress = farmerDailyEarnings - mirrorDailyInflation;
  const currentGap = lastMirrorPrice - currentNetWorth;
  const daysToMirror = !hasMirrorHistory
    ? Infinity
    : currentGap <= 0
      ? 0
      : netDailyProgress > 0
        ? Math.ceil(currentGap / netDailyProgress)
        : Infinity;

  // how much div/h he'd need to add to just break even with mirror inflation
  const breakEvenDivPerHour = avgHoursPerDay > 0 ? mirrorDailyInflation / avgHoursPerDay : 0;
  const divPerHourShortfall = breakEvenDivPerHour - divPerHour;
  // div/h needed to actually close the gap in 30 days at current stream hours
  const divPerHourToWin30d =
    avgHoursPerDay > 0 ? (currentGap / 30 + mirrorDailyInflation) / avgHoursPerDay : 0;

  return {
    chartData,
    totalHours,
    totalStreams: streamData.length,
    avgHoursPerDay,
    currentNetWorth,
    divPerHour,
    firstMirrorPrice,
    lastMirrorPrice,
    mirrorDailyInflation,
    mirrorTotalIncrease,
    mirrorPctIncrease,
    biggestSingleDay,
    daysToMirror,
    divPerHourShortfall,
    divPerHourToWin30d,
  };
}

export type OverlaySnapshot = {
  updatedAt: string;
  netWorth: number;
  mirrorPrice: number;
  mirrorPriceDelta: number;
  mirrorDailyInflation: number;
  // JSON has no Infinity - null means "no eta can be computed yet".
  daysToMirror: number | null;
};

export function buildOverlaySnapshot(
  mirrorHistory: DailyRate[],
  farmerProgress: DailyRate[],
  streamData: DailyHours[],
): OverlaySnapshot {
  const stats = computeChallengeStats(mirrorHistory, farmerProgress, streamData);

  const mirrorPriceDelta =
    mirrorHistory.length > 1
      ? mirrorHistory[mirrorHistory.length - 1].rate -
        mirrorHistory[mirrorHistory.length - 2].rate
      : 0;

  return {
    updatedAt: new Date().toISOString(),
    netWorth: stats.currentNetWorth,
    mirrorPrice: stats.lastMirrorPrice,
    mirrorPriceDelta,
    mirrorDailyInflation: Math.round(stats.mirrorDailyInflation),
    daysToMirror: stats.daysToMirror === Infinity ? null : stats.daysToMirror,
  };
}
