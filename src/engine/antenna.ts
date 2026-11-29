/**
 * Antenna Gain Model & Radiation Patterns
 * Implements Gaussian main-lobe power pattern and beamwidth-gain trade-off.
 */

import { degToRad, linearToDbi } from './units';

/**
 * Calculate peak boresight antenna gain G0 from horizontal and vertical HPBW.
 * Directivity formula: G0_lin = (4 * pi * efficiency) / (theta_H_rad * theta_V_rad)
 * Enforces physical law: widening beamwidth strictly reduces peak gain.
 */
export function calculatePeakGainLinear(
  horizontalHpbwDeg: number,
  verticalHpbwDeg: number,
  efficiency: number = 0.65
): number {
  const thetaHRad = degToRad(horizontalHpbwDeg);
  const thetaVRad = degToRad(verticalHpbwDeg);
  return (4 * Math.PI * efficiency) / (thetaHRad * thetaVRad);
}

export function calculatePeakGainDbi(
  horizontalHpbwDeg: number,
  verticalHpbwDeg: number,
  efficiency: number = 0.65
): number {
  const g0Lin = calculatePeakGainLinear(horizontalHpbwDeg, verticalHpbwDeg, efficiency);
  return linearToDbi(g0Lin);
}

/**
 * Normalized Gaussian power pattern factor G(theta, phi) / G0
 * At theta = +/- HPBW/2, factor is exactly 0.5 (-3 dB).
 * G(theta) / G0 = exp(-4 * ln(2) * (theta / HPBW)^2)
 */
export function calculateGaussianPatternFactor(
  azimuthDeg: number,
  elevationDeg: number,
  horizontalHpbwDeg: number,
  verticalHpbwDeg: number
): number {
  const theta3Db = horizontalHpbwDeg / 2;
  const phi3Db = verticalHpbwDeg / 2;

  // Normalized angle ratios
  const u = azimuthDeg / theta3Db;
  const v = elevationDeg / phi3Db;

  // Power pattern falloff: exp(-ln(2) * u^2) is 0.5 when u=1 (theta = theta3Db)
  const factorH = Math.exp(-Math.LN2 * (u * u));
  const factorV = Math.exp(-Math.LN2 * (v * v));

  return factorH * factorV;
}

/**
 * Calculate absolute antenna gain in linear units at (azimuthDeg, elevationDeg)
 */
export function calculateGainLinear(
  azimuthDeg: number,
  elevationDeg: number,
  horizontalHpbwDeg: number,
  verticalHpbwDeg: number,
  efficiency: number = 0.65
): number {
  const g0Lin = calculatePeakGainLinear(horizontalHpbwDeg, verticalHpbwDeg, efficiency);
  const patternFactor = calculateGaussianPatternFactor(
    azimuthDeg,
    elevationDeg,
    horizontalHpbwDeg,
    verticalHpbwDeg
  );
  return g0Lin * patternFactor;
}

/**
 * Calculate absolute antenna gain in dBi at (azimuthDeg, elevationDeg)
 */
export function calculateGainDbi(
  azimuthDeg: number,
  elevationDeg: number,
  horizontalHpbwDeg: number,
  verticalHpbwDeg: number,
  efficiency: number = 0.65
): number {
  const gLin = calculateGainLinear(
    azimuthDeg,
    elevationDeg,
    horizontalHpbwDeg,
    verticalHpbwDeg,
    efficiency
  );
  return linearToDbi(gLin);
}
