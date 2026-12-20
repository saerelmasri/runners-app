const EARTH_RADIUS_M = 6_371_000;

type LatLon = { lat: number; lon: number };

const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in metres (haversine). */
export function distanceM(a: LatLon, b: LatLon): number {
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

/** Seconds per kilometre, or null when there is too little distance to say. */
export function paceSecPerKm(distanceMeters: number, seconds: number): number | null {
  if (distanceMeters < 1 || seconds <= 0) return null;
  return seconds / (distanceMeters / 1000);
}
