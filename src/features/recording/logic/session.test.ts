import { distanceM } from '@/shared/geo/distance';
import { addFix, currentPace, movingTimeMs, pause, resume, start, type Fix } from './session';

// ~0.0000899 degrees of latitude is 10 m.
const LAT_PER_10M = 10 / 111_195;
const T0 = 1_700_000_000_000;

/** A fix `meters` north of the origin at `seconds` after T0. */
const fixAt = (meters: number, seconds: number, accuracy: number | null = 5): Fix => ({
  lat: (meters / 10) * LAT_PER_10M,
  lon: 0,
  t: T0 + seconds * 1000,
  accuracy,
});

describe('recording session', () => {
  it('adds distance between good fixes', () => {
    let s = start(T0);
    s = addFix(s, fixAt(0, 0));
    s = addFix(s, fixAt(10, 3));
    s = addFix(s, fixAt(20, 6));
    expect(s.distanceM).toBeCloseTo(20, 0);
    expect(s.points).toHaveLength(3);
  });

  it('drops inaccurate fixes and GPS jumps', () => {
    let s = start(T0);
    s = addFix(s, fixAt(0, 0));
    s = addFix(s, fixAt(10, 3, 80)); // poor accuracy
    s = addFix(s, fixAt(500, 4)); // 500 m in 4 s
    expect(s.points).toHaveLength(1);
    expect(s.distanceM).toBe(0);
  });

  it('does not count distance or time across a pause', () => {
    let s = start(T0);
    s = addFix(s, fixAt(0, 0));
    s = addFix(s, fixAt(30, 10));
    s = pause(s, T0 + 10_000);
    s = addFix(s, fixAt(200, 60)); // ignored while paused
    s = resume(s, T0 + 70_000);
    s = addFix(s, fixAt(300, 70)); // first fix after resume: no bridge
    s = addFix(s, fixAt(330, 80));
    expect(s.distanceM).toBeCloseTo(60, 0);
    expect(movingTimeMs(s, T0 + 80_000)).toBe(20_000);
  });

  it('reports current pace from the recent window', () => {
    let s = start(T0);
    // 10 m every 3 s = 5:00 per km
    for (let i = 0; i <= 10; i++) s = addFix(s, fixAt(i * 10, i * 3));
    expect(currentPace(s)).toBeCloseTo(300, 0);
  });

  it('has no current pace before 20 m of data', () => {
    let s = start(T0);
    s = addFix(s, fixAt(0, 0));
    s = addFix(s, fixAt(10, 3));
    expect(currentPace(s)).toBeNull();
  });

  it('uses the same metres-per-degree as the distance helper', () => {
    expect(distanceM({ lat: 0, lon: 0 }, { lat: LAT_PER_10M, lon: 0 })).toBeCloseTo(10, 1);
  });
});
