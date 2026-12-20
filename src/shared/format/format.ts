const pad = (n: number) => String(n).padStart(2, '0');

/** 75 -> "1:15", 3725 -> "1:02:05". */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
}

/** Seconds per km -> "5:20". Null or unrealistic values -> "--:--". */
export function formatPace(secPerKm: number | null): string {
  if (secPerKm == null || !Number.isFinite(secPerKm) || secPerKm > 59 * 60) return '--:--';
  const rounded = Math.round(secPerKm);
  return `${Math.floor(rounded / 60)}:${pad(rounded % 60)}`;
}

/** Metres -> kilometres with two decimals, e.g. 5021 -> "5.02". */
export function formatKm(meters: number): string {
  // Round to the metre first so 2489.9999 m (float noise from summing segments) shows 2.49, not 2.48.
  return (Math.floor(Math.round(meters) / 10) / 100).toFixed(2);
}

/** Epoch ms -> "Sat 20 Dec · 07:45" in the phone's locale. */
export function formatRunDate(epochMs: number): string {
  const d = new Date(epochMs);
  const day = d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const time = d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  return `${day} · ${time}`;
}
