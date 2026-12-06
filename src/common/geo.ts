/**
 * Calculates great-circle distance in kilometers using the Haversine formula.
 */
export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Estimates driving time in minutes through Syunik mountain terrain.
 * Assumes average speed of ~42 km/h plus a 4-minute transition buffer.
 */
export function estimateDriveMinutes(distanceKm: number): number {
  if (distanceKm <= 0.5) return 2;
  return Math.round((distanceKm / 42) * 60) + 4;
}
