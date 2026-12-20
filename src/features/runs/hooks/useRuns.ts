import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { getRun, listRuns } from '../data/runRepository';
import type { Run, RunSummary } from '../types';

/** All runs, reloaded every time the screen comes into focus (e.g. after recording). */
export function useRuns() {
  const [runs, setRuns] = useState<RunSummary[] | null>(null);
  const [error, setError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      listRuns()
        .then((r) => active && (setRuns(r), setError(false)))
        .catch(() => active && setError(true));
      return () => {
        active = false;
      };
    }, []),
  );

  return { runs, error };
}

/** One run with its splits and track. `undefined` while loading, `null` if not found. */
export function useRun(id: string | undefined) {
  const [run, setRun] = useState<Run | null | undefined>(undefined);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      if (!id) setRun(null);
      else getRun(id).then((r) => active && setRun(r)).catch(() => active && setRun(null));
      return () => {
        active = false;
      };
    }, [id]),
  );

  return run;
}
