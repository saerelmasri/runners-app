import { distanceM } from '@/shared/geo/distance';
import type { Split, TrackPoint } from '../types';

const SPLIT_M = 1000;

/**
 * Kilometre splits from a track. Time across a pause (a segment change) is not counted,
 * and each kilometre boundary is placed by interpolating between the two fixes around it.
 */
export function computeSplits(points: TrackPoint[]): Split[] {
  const splits: Split[] = [];
  let splitDist = 0;
  let splitTime = 0;

  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (a.segment !== b.segment) continue;

    let d = distanceM(a, b);
    let t = (b.t - a.t) / 1000;
    while (d > 0 && splitDist + d >= SPLIT_M) {
      const need = SPLIT_M - splitDist;
      const tNeed = t * (need / d);
      splits.push({ index: splits.length + 1, distanceM: SPLIT_M, durationS: splitTime + tNeed });
      d -= need;
      t -= tNeed;
      splitDist = 0;
      splitTime = 0;
    }
    splitDist += d;
    splitTime += t;
  }

  if (splitDist >= 10) {
    splits.push({ index: splits.length + 1, distanceM: splitDist, durationS: splitTime });
  }
  return splits;
}
