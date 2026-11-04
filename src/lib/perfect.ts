export type PerfectLog = {
  discipline: string;
  mode?: string;
  score?: number | null;
  time?: number | null;
  totalItems?: number | null;
};

// Train, Rated and Official use the same standard set sizes.
export const STANDARD_SCORES: Record<string, number> = {
  Cards: 52, Numbers: 80, Images: 30, Words: 50, Names: 30, "International Names": 30,
};

export function isPerfectPracticeLog(log: PerfectLog): boolean | "unknown" {
  const maximum = STANDARD_SCORES[log.discipline];
  if (!maximum || !Number.isFinite(log.score) || log.score == null || log.score < 0 || log.score > maximum) return "unknown";
  if (log.totalItems != null) {
    if (!Number.isInteger(log.totalItems) || log.totalItems <= 0 || log.score > log.totalItems) return "unknown";
    return log.score === log.totalItems;
  }
  if (log.mode != null && !["train", "rated", "official"].includes(log.mode)) return "unknown";
  return log.score === maximum;
}

export function calculatePerfectStats(logs: PerfectLog[]) {
  const eligible = logs.filter((log) => isPerfectPracticeLog(log) !== "unknown");
  const perfect = eligible.filter((log) => isPerfectPracticeLog(log) === true);
  const minimum = (items: PerfectLog[]) => {
    const times = items.map((log) => log.time).filter((time): time is number => typeof time === "number" && Number.isFinite(time) && time > 0);
    return times.length ? Math.min(...times) : null;
  };
  return {
    perfectRate: eligible.length ? perfect.length / eligible.length * 100 : null,
    perfectCount: perfect.length,
    eligibleCount: eligible.length,
    bestTimePerfect: minimum(perfect),
    bestTimeAll: minimum(logs),
  };
}
