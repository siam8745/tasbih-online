export const KAABA_COORDS = {
  latitude: 21.4225,
  longitude: 39.8262,
};

const toRad = (deg: number) => (deg * Math.PI) / 180;
const toDeg = (rad: number) => (rad * 180) / Math.PI;

/**
 * Great-circle initial bearing (forward azimuth) in degrees clockwise from True North [0, 360).
 */
export function calculateQiblaBearing(lat: number, lon: number): number {
  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA_COORDS.latitude);
  const dLambda = toRad(KAABA_COORDS.longitude - lon);

  const y = Math.sin(dLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLambda);
  const theta = toDeg(Math.atan2(y, x));
  return (theta + 360) % 360;
}

/**
 * Great-circle Haversine distance in kilometers to the Kaaba.
 */
export function calculateDistanceToKaabaKm(lat: number, lon: number): number {
  const R = 6371;
  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA_COORDS.latitude);
  const dPhi = toRad(KAABA_COORDS.latitude - lat);
  const dLambda = toRad(KAABA_COORDS.longitude - lon);

  const a =
    Math.sin(dPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function compassDirectionLabel(bearing: number): string {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return dirs[Math.round(bearing / 22.5) % 16];
}

export function validateCoordinates(latStr: string, lonStr: string): { lat: number; lon: number } | null {
  const lat = Number(latStr.trim());
  const lon = Number(lonStr.trim());
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (lat < -90 || lat > 90) return null;
  if (lon < -180 || lon > 180) return null;
  return { lat, lon };
}
