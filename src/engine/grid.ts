/**
 * Blind-Zone Grid Protocol Engine
 * Standardizes test-region bounds, ground-plane grid sampling, and blind-zone calculation.
 */

import { RadarConfig, TestGridConfig, GridCell, BlindZoneMetrics } from './types';
import { calculateReceivedPower } from './radar';
import { Vector3D, DEFAULT_ANTENNA_MOUNT } from './coords';

export const DEFAULT_TEST_GRID: TestGridConfig = {
  minRangeM: 2, // Close-in blind zone start
  maxRangeM: 100, // Extent of evaluated forward corridor
  lateralWidthM: 40, // 40 m total width (-20 m to +20 m)
  gridStepM: 2, // 2-metre uniform cell resolution
  referenceRcsM2: 1.0, // 1.0 m² (0 dBsm standard benchmark)
  referenceHeightM: 0.5, // 0.5 m obstacle height above rails
};

export interface GridEvaluationOutput {
  cells: GridCell[];
  metrics: BlindZoneMetrics;
}

/**
 * Evaluates the ground plane grid deterministically.
 * A cell counts as covered if and only if:
 *   1. It lies within the configured angular FOV, AND
 *   2. Its calculated received power Pr meets or exceeds the sensitivity threshold.
 */
export function evaluateTestGrid(
  radar: RadarConfig,
  gridConfig: TestGridConfig = DEFAULT_TEST_GRID,
  antennaMount: Vector3D = DEFAULT_ANTENNA_MOUNT
): GridEvaluationOutput {
  const { minRangeM, maxRangeM, lateralWidthM, gridStepM, referenceRcsM2, referenceHeightM } =
    gridConfig;

  const halfWidth = lateralWidthM / 2;
  const horizFov = radar.angularFovHorizDeg ?? radar.horizontalHpbwDeg;
  const vertFov = radar.angularFovVertDeg ?? radar.verticalHpbwDeg;

  const cells: GridCell[] = [];
  let totalEvaluated = 0;
  let failedCount = 0;

  // Relative antenna vertical height offset
  const dy = referenceHeightM - antennaMount.y;

  for (let z = minRangeM; z <= maxRangeM; z += gridStepM) {
    for (let x = -halfWidth; x <= halfWidth; x += gridStepM) {
      totalEvaluated++;

      // Relative vector dx, dy, dz from antenna
      const dx = x - antennaMount.x;
      const dz = z; // z is forward range along track
      const rangeM = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const horizDist = Math.sqrt(dx * dx + dz * dz);

      const azimuthDeg = (Math.atan2(dx, dz) * 180) / Math.PI;
      const elevationDeg = (Math.atan2(dy, horizDist) * 180) / Math.PI;

      // 1. Angular FOV check
      const inHorizFov = Math.abs(azimuthDeg) <= horizFov / 2;
      const inVertFov = Math.abs(elevationDeg) <= vertFov / 2;
      const inFov = inHorizFov && inVertFov;

      // 2. Power check
      const ret = calculateReceivedPower(
        radar,
        rangeM,
        azimuthDeg,
        elevationDeg,
        referenceRcsM2
      );
      const powerSufficient = ret.receivedPowerDbm >= radar.receiverSensitivityDbm;

      const isCovered = inFov && powerSufficient;

      if (!isCovered) {
        failedCount++;
      }

      cells.push({
        x,
        z,
        rangeM,
        azimuthDeg,
        receivedPowerDbm: ret.receivedPowerDbm,
        isCovered,
        inFov,
        powerSufficient,
      });
    }
  }

  const coveredCount = totalEvaluated - failedCount;
  const blindZonePercent =
    totalEvaluated > 0 ? (failedCount / totalEvaluated) * 100 : 0;

  const metrics: BlindZoneMetrics = {
    totalEvaluatedSamples: totalEvaluated,
    failedSamples: failedCount,
    coveredSamples: coveredCount,
    blindZonePercent: Number(blindZonePercent.toFixed(2)),
    testRegionBounds: {
      minRangeM,
      maxRangeM,
      lateralWidthM,
      gridStepM,
    },
    referenceRcsM2,
    referenceHeightM,
    receiverSensitivityDbm: radar.receiverSensitivityDbm,
    hpbwHorizDeg: radar.horizontalHpbwDeg,
    hpbwVertDeg: radar.verticalHpbwDeg,
  };

  return { cells, metrics };
}
