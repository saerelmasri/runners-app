import type { RunSummary } from '../types';

/** Monday 00:00 local time of the week containing `now`. */
export function startOfWeek(now: number): number {
  const d = new Date(now);
  const daysSinceMonday = (d.getDay() + 6) % 7;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - daysSinceMonday);
  return d.getTime();
}

export function weekSummary(runs: RunSummary[], now: number) {
  const from = startOfWeek(now);
  const thisWeek = runs.filter((r) => r.startedAt >= from && r.startedAt <= now);
  return {
    runCount: thisWeek.length,
    distanceM: thisWeek.reduce((sum, r) => sum + r.distanceM, 0),
    movingTimeS: thisWeek.reduce((sum, r) => sum + r.movingTimeS, 0),
  };
}
