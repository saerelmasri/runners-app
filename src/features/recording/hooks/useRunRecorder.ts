import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { newRunId, saveRun } from '@/features/runs';
import { paceSecPerKm } from '@/shared/geo/distance';
import { buildRun } from '../logic/buildRun';
import {
  addFix,
  currentPace,
  idleSession,
  MAX_ACCURACY_M,
  movingTimeMs,
  pause,
  resume,
  start,
  type Session,
} from '../logic/session';

export type GpsStatus = 'checking' | 'denied' | 'searching' | 'weak' | 'ready' | 'error';

/**
 * Owns one run recording: GPS subscription, the session state and the 1-second clock.
 * GPS starts when the screen opens, so it has a fix by the time you press Start.
 */
export function useRunRecorder() {
  const [session, setSession] = useState<Session>(idleSession);
  const [now, setNow] = useState(() => Date.now());
  const [gps, setGps] = useState<GpsStatus>('checking');

  useEffect(() => {
    let cancelled = false;
    let subscription: Location.LocationSubscription | null = null;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (cancelled) return;
      if (status !== 'granted') {
        setGps('denied');
        return;
      }
      setGps('searching');
      const sub = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.BestForNavigation, timeInterval: 1000, distanceInterval: 2 },
        (loc) => {
          const accuracy = loc.coords.accuracy ?? null;
          setGps(accuracy != null && accuracy > MAX_ACCURACY_M ? 'weak' : 'ready');
          setSession((s) =>
            addFix(s, {
              lat: loc.coords.latitude,
              lon: loc.coords.longitude,
              t: loc.timestamp,
              accuracy,
            }),
          );
        },
        () => setGps('error'),
      );
      if (cancelled) sub.remove();
      else subscription = sub;
    })().catch(() => {
      if (!cancelled) setGps('error');
    });

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, []);

  useEffect(() => {
    if (session.status !== 'running') return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [session.status]);

  // Keep the screen on during a run: Expo Go only gets GPS while the app is in front.
  const recording = session.status !== 'idle';
  useEffect(() => {
    if (!recording) return;
    const tag = 'run-recording';
    // Both can reject (e.g. browser denies the lock, or release before it activated); the run must not crash over it.
    activateKeepAwakeAsync(tag).catch(() => {});
    return () => {
      Promise.resolve()
        .then(() => deactivateKeepAwake(tag))
        .catch(() => {});
    };
  }, [recording]);

  const onStart = useCallback(() => {
    const t = Date.now();
    setNow(t);
    setSession(start(t));
  }, []);

  const onPause = useCallback(() => {
    const t = Date.now();
    setNow(t);
    setSession((s) => pause(s, t));
  }, []);

  const onResume = useCallback(() => setSession((s) => resume(s, Date.now())), []);

  /** Saves the run and returns its id. */
  const onFinish = useCallback(async () => {
    const t = Date.now();
    const run = buildRun(session, t, newRunId(t));
    await saveRun(run);
    return run.id;
  }, [session]);

  const movingS = movingTimeMs(session, now) / 1000;
  return {
    status: session.status,
    gps,
    distanceM: session.distanceM,
    movingTimeS: movingS,
    currentPace: currentPace(session),
    averagePace: session.distanceM >= 50 ? paceSecPerKm(session.distanceM, movingS) : null,
    start: onStart,
    pause: onPause,
    resume: onResume,
    finish: onFinish,
  };
}
