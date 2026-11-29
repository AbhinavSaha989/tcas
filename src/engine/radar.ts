/**
 * Monostatic Radar Equation & Maximum Range Solver
 * Pr = (Pt * Gt * Gr * lambda^2 * sigma) / ((4 * pi)^3 * R^4 * L)
 */

import {
  dbmToWatts,
  wattsToDbm,
  dbToLinearLoss,
  calculateWavelength,
  dbsmToM2,
} from './units';
import { calculateGainLinear } from './antenna';
import { RadarConfig } from './types';

export interface RadarReturn {
  receivedPowerWatts: number;
  receivedPowerDbm: number;
  gainTransmitLinear: number;
  gainReceiveLinear: number;
  wavelengthM: number;
}

/**
 * Calculate received power Pr for a monostatic radar.
 * Since the same antenna is used for transmit and receive, Gt = Gr = G(azimuth, elevation).
 */
export function calculateReceivedPower(
  config: RadarConfig,
  rangeM: number,
  azimuthDeg: number,
  elevationDeg: number,
  rcsM2: number
): RadarReturn {
  if (rangeM <= 0.01) {
    // Avoid division by zero at origin
    return {
      receivedPowerWatts: Infinity,
      receivedPowerDbm: 100,
      gainTransmitLinear: 1,
      gainReceiveLinear: 1,
      wavelengthM: calculateWavelength(config.frequencyGHz),
    };
  }

  const ptWatts = dbmToWatts(config.transmitPowerDbm);
  const lambdaM = calculateWavelength(config.frequencyGHz);
  const lossLinear = dbToLinearLoss(config.aggregateLossesDb);

  const gainLinear = calculateGainLinear(
    azimuthDeg,
    elevationDeg,
    config.horizontalHpbwDeg,
    config.verticalHpbwDeg,
    config.antennaEfficiency
  );

  const gt = gainLinear;
  const gr = gainLinear;

  const numerator = ptWatts * gt * gr * Math.pow(lambdaM, 2) * rcsM2;
  const denominator = Math.pow(4 * Math.PI, 3) * Math.pow(rangeM, 4) * lossLinear;

  const prWatts = numerator / denominator;
  const prDbm = wattsToDbm(prWatts);

  return {
    receivedPowerWatts: prWatts,
    receivedPowerDbm: prDbm,
    gainTransmitLinear: gt,
    gainReceiveLinear: gr,
    wavelengthM: lambdaM,
  };
}

/**
 * Solve maximum detection range R_max at given azimuth and elevation
 * where Pr >= receiverSensitivityDbm.
 */
export function calculateMaxDetectionRange(
  config: RadarConfig,
  azimuthDeg: number,
  elevationDeg: number,
  rcsM2: number
): number {
  const ptWatts = dbmToWatts(config.transmitPowerDbm);
  const pSensWatts = dbmToWatts(config.receiverSensitivityDbm);
  const lambdaM = calculateWavelength(config.frequencyGHz);
  const lossLinear = dbToLinearLoss(config.aggregateLossesDb);

  const gainLinear = calculateGainLinear(
    azimuthDeg,
    elevationDeg,
    config.horizontalHpbwDeg,
    config.verticalHpbwDeg,
    config.antennaEfficiency
  );

  const gt = gainLinear;
  const gr = gainLinear;

  const numerator = ptWatts * gt * gr * Math.pow(lambdaM, 2) * rcsM2;
  const denominator = Math.pow(4 * Math.PI, 3) * pSensWatts * lossLinear;

  if (denominator <= 0 || numerator <= 0) return 0;

  const rMax = Math.pow(numerator / denominator, 0.25);
  return rMax;
}
