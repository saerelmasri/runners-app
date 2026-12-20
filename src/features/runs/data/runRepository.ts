import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Run, RunSummary } from '../types';

// shortcut: one JSON entry per run plus a summary index in AsyncStorage; move to SQLite when we need queries across runs (records, routes).
const INDEX_KEY = 'runs:index:v1';
const runKey = (id: string) => `runs:item:v1:${id}`;

async function readIndex(): Promise<RunSummary[]> {
  const raw = await AsyncStorage.getItem(INDEX_KEY);
  return raw ? (JSON.parse(raw) as RunSummary[]) : [];
}

function toSummary({ points: _points, splits: _splits, ...summary }: Run): RunSummary {
  return summary;
}

/** All runs, newest first, without tracks. */
export async function listRuns(): Promise<RunSummary[]> {
  const index = await readIndex();
  return [...index].sort((a, b) => b.startedAt - a.startedAt);
}

export async function getRun(id: string): Promise<Run | null> {
  const raw = await AsyncStorage.getItem(runKey(id));
  return raw ? (JSON.parse(raw) as Run) : null;
}

/** Writes the run before the index, so the index never points at a missing run. */
export async function saveRun(run: Run): Promise<void> {
  await AsyncStorage.setItem(runKey(run.id), JSON.stringify(run));
  const index = (await readIndex()).filter((r) => r.id !== run.id);
  await AsyncStorage.setItem(INDEX_KEY, JSON.stringify([...index, toSummary(run)]));
}

export async function deleteRun(id: string): Promise<void> {
  const index = (await readIndex()).filter((r) => r.id !== id);
  await AsyncStorage.setItem(INDEX_KEY, JSON.stringify(index));
  await AsyncStorage.removeItem(runKey(id));
}

export function newRunId(now: number): string {
  return `${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
