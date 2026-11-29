/**
 * RF Unit Conversion Library
 * Enforces strict conversions between logarithmic and linear units.
 */

export const SPEED_OF_LIGHT = 299792458; // m/s

export function dbmToWatts(dbm: number): number {
  return Math.pow(10, (dbm - 30) / 10);
}

export function wattsToDbm(watts: number): number {
  if (watts <= 0) return -Infinity;
  return 10 * Math.log10(watts) + 30;
}

export function dbiToLinear(dbi: number): number {
  return Math.pow(10, dbi / 10);
}

export function linearToDbi(linear: number): number {
  if (linear <= 0) return -Infinity;
  return 10 * Math.log10(linear);
}

export function dbsmToM2(dbsm: number): number {
  return Math.pow(10, dbsm / 10);
}

export function m2ToDbsm(m2: number): number {
  if (m2 <= 0) return -Infinity;
  return 10 * Math.log10(m2);
}

export function dbToLinearLoss(db: number): number {
  return Math.pow(10, db / 10);
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function calculateWavelength(frequencyGHz: number): number {
  const fHz = frequencyGHz * 1e9;
  return SPEED_OF_LIGHT / fHz;
}
