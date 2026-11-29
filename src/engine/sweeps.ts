/**
 * Beamwidth Parameter Sweeps
 * Evaluates performance metrics across HPBW range (30° to 150°) with all other variables held strictly constant.
 */

import { RadarConfig, TargetDefinition, TestGridConfig, SweepPoint } from './types';
import { calculatePeakGainDbi } from './antenna';
import { calculateMaxDetectionRange } from './radar';
import { evaluateTestGrid, DEFAULT_TEST_GRID } from './grid';
import { evaluateTarget } from './classifier';

export function runBeamwidthSweep(
  baseRadar: RadarConfig,
  targets: TargetDefinition[],
  gridConfig: TestGridConfig = DEFAULT_TEST_GRID,
  minHpbw: number = 30,
  maxHpbw: number = 150,
  stepHpbw: number = 10
): SweepPoint[] {
  const sweepResults: SweepPoint[] = [];

  for (let hpbw = minHpbw; hpbw <= maxHpbw; hpbw += stepHpbw) {
    // Clone radar config with only horizontal beamwidth varied
    const sweptRadar: RadarConfig = {
      ...baseRadar,
      horizontalHpbwDeg: hpbw,
      // Default FOV follows HPBW
      angularFovHorizDeg: hpbw,
    };

    // 1. Peak Gain
    const peakGainDbi = calculatePeakGainDbi(
      sweptRadar.horizontalHpbwDeg,
      sweptRadar.verticalHpbwDeg,
      sweptRadar.antennaEfficiency
    );

    // 2. Boresight Detection Range (at azimuth=0, elevation=0) for reference target
    const boresightRangeM = calculateMaxDetectionRange(
      sweptRadar,
      0,
      0,
      gridConfig.referenceRcsM2
    );

    // 3. Blind Zone Percentage
    const { metrics } = evaluateTestGrid(sweptRadar, gridConfig);

    // 4. Target detection counts
    let detectedCount = 0;
    for (const t of targets) {
      const evalResult = evaluateTarget(t, sweptRadar);
      if (evalResult.state === 'detected') {
        detectedCount++;
      }
    }

    sweepResults.push({
      hpbwDeg: hpbw,
      peakGainDbi: Number(peakGainDbi.toFixed(2)),
      boresightDetectionRangeM: Number(boresightRangeM.toFixed(1)),
      blindZonePercent: metrics.blindZonePercent,
      detectedCount,
      totalTargetCount: targets.length,
    });
  }

  return sweepResults;
}
