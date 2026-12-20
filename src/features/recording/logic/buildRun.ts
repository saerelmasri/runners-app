import { computeSplits } from '@/features/runs';
import type { Run } from '@/features/runs';
import { movingTimeMs, type Session } from './session';

/** Turns a finished session into a run to save. */
export function buildRun(s: Session, now: number, id: string): Run {
  if (s.startedAt == null) throw new Error('Cannot build a run from a session that never started');
  return {
    id,
    startedAt: s.startedAt,
    distanceM: s.distanceM,
    movingTimeS: Math.round(movingTimeMs(s, now) / 1000),
    elapsedTimeS: Math.round((now - s.startedAt) / 1000),
    splits: computeSplits(s.points),
    points: s.points,
  };
}
