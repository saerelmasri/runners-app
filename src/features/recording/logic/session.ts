import { distanceM, paceSecPerKm } from '@/shared/geo/distance';
import type { TrackPoint } from '@/features/runs/types';

/** GPS fixes worse than this are dropped. */
export const MAX_ACCURACY_M = 25;
/** Faster than this between two fixes is a GPS jump, not running (36 km/h). */
export const MAX_SPEED_MPS = 10;

export type Fix = { lat: number; lon: number; t: number; accuracy: number | null };

export type SessionStatus = 'idle' | 'running' | 'paused';

export type Session = {
  status: SessionStatus;
  startedAt: number | null;
  /** When the current running stretch began; null while paused or idle. */
  resumedAt: number | null;
  /** Moving time banked from finished running stretches. */
  bankedMs: number;
  segment: number;
  distanceM: number;
  points: TrackPoint[];
};

export const idleSession: Session = {
  status: 'idle',
  startedAt: null,
  resumedAt: null,
  bankedMs: 0,
  segment: 0,
  distanceM: 0,
  points: [],
};

export function start(now: number): Session {
  return { ...idleSession, status: 'running', startedAt: now, resumedAt: now };
}

export function pause(s: Session, now: number): Session {
  if (s.status !== 'running' || s.resumedAt == null) return s;
  return { ...s, status: 'paused', resumedAt: null, bankedMs: s.bankedMs + (now - s.resumedAt) };
}

export function resume(s: Session, now: number): Session {
  if (s.status !== 'paused') return s;
  return { ...s, status: 'running', resumedAt: now, segment: s.segment + 1 };
}

export function movingTimeMs(s: Session, now: number): number {
  return s.bankedMs + (s.status === 'running' && s.resumedAt != null ? now - s.resumedAt : 0);
}

/** Adds a GPS fix while running, dropping inaccurate fixes and jumps. */
export function addFix(s: Session, fix: Fix): Session {
  if (s.status !== 'running') return s;
  if (fix.accuracy != null && fix.accuracy > MAX_ACCURACY_M) return s;

  const prev = s.points[s.points.length - 1];
  const point: TrackPoint = { lat: fix.lat, lon: fix.lon, t: fix.t, segment: s.segment };
  if (!prev || prev.segment !== s.segment) {
    return { ...s, points: [...s.points, point] };
  }

  const dt = (fix.t - prev.t) / 1000;
  if (dt <= 0) return s;
  const d = distanceM(prev, point);
  if (d / dt > MAX_SPEED_MPS) return s;

  return { ...s, points: [...s.points, point], distanceM: s.distanceM + d };
}

/** Pace over the last `windowS` seconds of the current stretch, or null if too little data. */
export function currentPace(s: Session, windowS = 20): number | null {
  const last = s.points[s.points.length - 1];
  if (!last || s.status !== 'running' || last.segment !== s.segment) return null;

  let d = 0;
  let firstT = last.t;
  for (let i = s.points.length - 1; i > 0; i--) {
    const a = s.points[i - 1];
    const b = s.points[i];
    if (a.segment !== s.segment || last.t - a.t > windowS * 1000) break;
    d += distanceM(a, b);
    firstT = a.t;
  }
  return d < 20 ? null : paceSecPerKm(d, (last.t - firstT) / 1000);
}
