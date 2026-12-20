import type { RunSummary } from '../types';
import { startOfWeek, weekSummary } from './weekSummary';

const run = (startedAt: number, distanceM: number): RunSummary => ({
  id: String(startedAt),
  startedAt,
  distanceM,
  movingTimeS: 1800,
  elapsedTimeS: 1900,
});

describe('weekSummary', () => {
  // Thursday 17 Dec 2026, 12:00 local
  const now = new Date(2026, 11, 17, 12).getTime();

  it('starts the week on Monday at midnight', () => {
    expect(new Date(startOfWeek(now))).toEqual(new Date(2026, 11, 14, 0, 0, 0, 0));
  });

  it('starts a Sunday in the week that began six days earlier', () => {
    const sunday = new Date(2026, 11, 20, 9).getTime();
    expect(new Date(startOfWeek(sunday))).toEqual(new Date(2026, 11, 14, 0, 0, 0, 0));
  });

  it('counts only this week', () => {
    const runs = [
      run(new Date(2026, 11, 13, 8).getTime(), 9000), // Sunday of last week
      run(new Date(2026, 11, 14, 7).getTime(), 5000),
      run(new Date(2026, 11, 17, 7).getTime(), 8000),
    ];
    expect(weekSummary(runs, now)).toEqual({ runCount: 2, distanceM: 13000, movingTimeS: 3600 });
  });
});
