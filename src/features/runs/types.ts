/** One GPS fix kept in a run. `segment` increases after each pause, so distance is never bridged across a pause. */
export type TrackPoint = {
  lat: number;
  lon: number;
  /** Milliseconds since epoch. */
  t: number;
  segment: number;
};

/** One kilometre split. The last split may be shorter than 1000 m. */
export type Split = {
  index: number;
  distanceM: number;
  durationS: number;
};

export type Run = {
  id: string;
  startedAt: number;
  distanceM: number;
  movingTimeS: number;
  elapsedTimeS: number;
  splits: Split[];
  points: TrackPoint[];
};

/** What the run list needs, without the heavy track and splits. */
export type RunSummary = Omit<Run, 'points' | 'splits'>;
