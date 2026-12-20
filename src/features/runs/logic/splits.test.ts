import type { TrackPoint } from '../types';
import { computeSplits } from './splits';

const LAT_PER_M = 1 / 111_195;
const T0 = 1_700_000_000_000;

/** A straight run north: one point every `stepM` metres at `secPerKm` pace. */
function track(totalM: number, secPerKm: number, stepM = 10, segment = 0, startM = 0, startS = 0) {
  const points: TrackPoint[] = [];
  for (let m = 0; m <= totalM; m += stepM) {
    points.push({
      lat: (startM + m) * LAT_PER_M,
      lon: 0,
      t: T0 + (startS + (m / 1000) * secPerKm) * 1000,
      segment,
    });
  }
  return points;
}

describe('computeSplits', () => {
  it('splits 2.5 km at 5:00/km into two full km and a partial', () => {
    const splits = computeSplits(track(2500, 300));
    expect(splits).toHaveLength(3);
    expect(splits[0].durationS).toBeCloseTo(300, 0);
    expect(splits[1].durationS).toBeCloseTo(300, 0);
    expect(splits[2].distanceM).toBeCloseTo(500, 0);
    expect(splits[2].durationS).toBeCloseTo(150, 0);
  });

  it('interpolates a boundary between sparse points', () => {
    const splits = computeSplits(track(1500, 300, 300));
    expect(splits[0].distanceM).toBe(1000);
    expect(splits[0].durationS).toBeCloseTo(300, 0);
  });

  it('skips the gap between pause segments', () => {
    const first = track(600, 300, 10, 0);
    // resumes 100 m further on, 10 minutes later
    const second = track(600, 300, 10, 1, 700, 780);
    const splits = computeSplits([...first, ...second]);
    expect(splits[0].durationS).toBeCloseTo(300, 0);
    expect(splits[1].distanceM).toBeCloseTo(200, 0);
  });

  it('returns nothing for an empty or one-point track', () => {
    expect(computeSplits([])).toEqual([]);
    expect(computeSplits(track(0, 300))).toEqual([]);
  });
});
