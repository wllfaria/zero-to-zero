export type UseEtaToMirrorResult = {
  value: string;
  subtitle: string;
  roast: string;
};

export type UseEtaToMirrorInput = {
  daysToMirror: number;
  divPerHourShortfall: number;
  divPerHourToWin: number;
  mirrorDailyInflation: number;
};

export type UseEtaToMirror = (input: UseEtaToMirrorInput) => UseEtaToMirrorResult;

const getValue = (daysToMirror: number) => {
  if (daysToMirror <= 0) return "WE GOT IT";
  return daysToMirror === Infinity ? "cooked" : `~${daysToMirror} days`;
};

const getSubtitle = ({
  daysToMirror,
  divPerHourShortfall,
  divPerHourToWin,
  mirrorDailyInflation,
}: UseEtaToMirrorInput) => {
  if (daysToMirror <= 0) return "lil gup got spooned";

  if (daysToMirror >= Infinity) {
    const shortfall = divPerHourShortfall.toFixed(1);
    const rationToWin = divPerHourToWin.toFixed(1);
    return `needs +${shortfall}d/h to stop bleeding, ${rationToWin}d/h to win in 30d`;
  }

  return `mirror inflating +${mirrorDailyInflation.toFixed(0)}d/day`;
};

const randomInfinityQuote = () => {
  const quotes = [
    "maybe we should give up",
    "can lil gup lock in?",
    "its cooked",
    "maybe we get it before next league",
  ];

  return quotes[Math.floor(Math.random() * quotes.length)];
};

const getRoast = (daysToMirror: number) => {
  if (daysToMirror <= 0) return "lil bro did it";
  else if (daysToMirror >= Infinity) return randomInfinityQuote();
  else if (daysToMirror >= 50) return "almost there copium";
  else if (daysToMirror >= 20) return "guys trust";
  else return "surely today";
};

export const useEtaToMirrorRoast: UseEtaToMirror = (input) => {
  return {
    value: getValue(input.daysToMirror),
    subtitle: getSubtitle(input),
    roast: getRoast(input.daysToMirror),
  };
};
