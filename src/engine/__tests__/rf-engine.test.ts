import { describe, it, expect } from 'vitest';
import {
  dbmToWatts,
  wattsToDbm,
  dbiToLinear,
  linearToDbi,
  dbsmToM2,
  m2ToDbsm,
  calculateWavelength,
  calculatePeakGainLinear,
  calculatePeakGainDbi,
  calculateGaussianPatternFactor,
  calculateGainLinear,
  calculateReceivedPower,
  calculateMaxDetectionRange,
  evaluateTarget,
  evaluateTestGrid,
  runBeamwidthSweep,
  sphericalToLocalCartesian,
  localCartesianToSpherical,
  RadarConfig,
  TargetDefinition,
} from '../index';

describe('1. RF Unit Conversions', () => {
  it('converts dBm <-> Watts round-trip with high accuracy', () => {
    const testCasesDbm = [-100, -85, 0, 10, 30, 43];
    for (const dbm of testCasesDbm) {
      const watts = dbmToWatts(dbm);
      const roundTrip = wattsToDbm(watts);
      expect(roundTrip).toBeCloseTo(dbm, 6);
    }
    // 30 dBm must equal exactly 1 Watt
    expect(dbmToWatts(30)).toBeCloseTo(1.0, 6);
    // 0 dBm must equal 1 mW (0.001 W)
    expect(dbmToWatts(0)).toBeCloseTo(0.001, 6);
  });

  it('converts dBi <-> Linear gain round-trip', () => {
    const testCasesDbi = [0, 3, 10, 15.5, 25];
    for (const dbi of testCasesDbi) {
      const lin = dbiToLinear(dbi);
      const roundTrip = linearToDbi(lin);
      expect(roundTrip).toBeCloseTo(dbi, 6);
    }
    // 0 dBi = 1.0 linear
    expect(dbiToLinear(0)).toBeCloseTo(1.0, 6);
    // 10 dBi = 10.0 linear
    expect(dbiToLinear(10)).toBeCloseTo(10.0, 6);
  });

  it('converts dBsm <-> m^2 RCS round-trip', () => {
    const testCasesDbsm = [-20, -10, 0, 5, 10];
    for (const dbsm of testCasesDbsm) {
      const m2 = dbsmToM2(dbsm);
      const roundTrip = m2ToDbsm(m2);
      expect(roundTrip).toBeCloseTo(dbsm, 6);
    }
    // 0 dBsm = 1.0 m^2
    expect(dbsmToM2(0)).toBeCloseTo(1.0, 6);
    // 10 dBsm = 10.0 m^2
    expect(dbsmToM2(10)).toBeCloseTo(10.0, 6);
  });

  it('calculates 77 GHz wavelength correctly', () => {
    const lambda = calculateWavelength(77); // ~3.89 mm
    expect(lambda).toBeCloseTo(0.0038934, 6);
  });
});

describe('2. Gaussian Antenna Pattern & Symmetry', () => {
  const hpbwH = 90;
  const hpbwV = 20;

  it('verifies G(0, 0) / G0 === 1.0 at boresight', () => {
    const factor = calculateGaussianPatternFactor(0, 0, hpbwH, hpbwV);
    expect(factor).toBeCloseTo(1.0, 6);
  });

  it('verifies G(theta_3dB) / G0 === 0.5 (-3 dB) at half-power angle', () => {
    const theta3Db = hpbwH / 2; // 45 deg
    const factorPos = calculateGaussianPatternFactor(theta3Db, 0, hpbwH, hpbwV);
    const factorNeg = calculateGaussianPatternFactor(-theta3Db, 0, hpbwH, hpbwV);

    expect(factorPos).toBeCloseTo(0.5, 6);
    expect(factorNeg).toBeCloseTo(0.5, 6);
  });

  it('verifies pattern symmetry: G(theta) === G(-theta)', () => {
    for (const theta of [10, 25, 45, 60, 80]) {
      const factorRight = calculateGaussianPatternFactor(theta, 0, hpbwH, hpbwV);
      const factorLeft = calculateGaussianPatternFactor(-theta, 0, hpbwH, hpbwV);
      expect(factorRight).toBeCloseTo(factorLeft, 9);
    }
  });
});

describe('3. Radar Equation Scaling Laws', () => {
  const baseConfig: RadarConfig = {
    frequencyGHz: 77,
    transmitPowerDbm: 10,
    receiverSensitivityDbm: -85,
    horizontalHpbwDeg: 90,
    verticalHpbwDeg: 20,
    aggregateLossesDb: 3,
    antennaEfficiency: 0.65,
  };

  it('doubling target range R decreases Pr by ~12.041 dB (1/R^4)', () => {
    const r1 = 20;
    const r2 = 40;
    const res1 = calculateReceivedPower(baseConfig, r1, 0, 0, 1.0);
    const res2 = calculateReceivedPower(baseConfig, r2, 0, 0, 1.0);

    const deltaDb = res1.receivedPowerDbm - res2.receivedPowerDbm;
    // 10 * log10( (40/20)^4 ) = 10 * log10(16) = 12.0411998...
    expect(deltaDb).toBeCloseTo(12.0412, 3);
  });

  it('doubling target RCS sigma increases Pr by ~3.010 dB', () => {
    const res1 = calculateReceivedPower(baseConfig, 30, 0, 0, 1.0);
    const res2 = calculateReceivedPower(baseConfig, 30, 0, 0, 2.0);

    const deltaDb = res2.receivedPowerDbm - res1.receivedPowerDbm;
    expect(deltaDb).toBeCloseTo(3.0103, 3);
  });

  it('doubling transmit power Pt (+3.01 dB) increases Pr by ~3.010 dB', () => {
    const res1 = calculateReceivedPower(baseConfig, 30, 0, 0, 1.0);
    const config2 = { ...baseConfig, transmitPowerDbm: baseConfig.transmitPowerDbm + 3.0103 };
    const res2 = calculateReceivedPower(config2, 30, 0, 0, 1.0);

    const deltaDb = res2.receivedPowerDbm - res1.receivedPowerDbm;
    expect(deltaDb).toBeCloseTo(3.0103, 3);
  });
});

describe('4. Gain vs. Beamwidth Trade-Off', () => {
  it('widening horizontal beamwidth strictly reduces peak gain G0', () => {
    const narrowHpbw = 30;
    const wideHpbw = 90;
    const vertHpbw = 20;

    const gNarrow = calculatePeakGainDbi(narrowHpbw, vertHpbw);
    const gWide = calculatePeakGainDbi(wideHpbw, vertHpbw);

    expect(gWide).toBeLessThan(gNarrow);
    // Since width increased by 3x (90/30 = 3), gain drops by 10 * log10(3) ~= 4.77 dB
    const deltaDbi = gNarrow - gWide;
    expect(deltaDbi).toBeCloseTo(10 * Math.log10(3), 3);
  });

  it('widening horizontal beamwidth reduces boresight maximum detection range', () => {
    const narrowConfig: RadarConfig = {
      frequencyGHz: 77,
      transmitPowerDbm: 10,
      receiverSensitivityDbm: -85,
      horizontalHpbwDeg: 30,
      verticalHpbwDeg: 20,
      aggregateLossesDb: 3,
      antennaEfficiency: 0.65,
    };
    const wideConfig: RadarConfig = {
      ...narrowConfig,
      horizontalHpbwDeg: 90,
    };

    const rMaxNarrow = calculateMaxDetectionRange(narrowConfig, 0, 0, 1.0);
    const rMaxWide = calculateMaxDetectionRange(wideConfig, 0, 0, 1.0);

    expect(rMaxWide).toBeLessThan(rMaxNarrow);
  });
});

describe('5. Target Classification Rules', () => {
  const radar: RadarConfig = {
    frequencyGHz: 77,
    transmitPowerDbm: 20,
    receiverSensitivityDbm: -110,
    horizontalHpbwDeg: 90, // FOV is +/- 45 deg
    verticalHpbwDeg: 20,
    aggregateLossesDb: 3,
    antennaEfficiency: 0.65,
  };

  it('classifies close-range target outside angular FOV as "outside_fov"', () => {
    const closeOutside: TargetDefinition = {
      id: 't-out',
      name: 'Close Target Outside FOV',
      kind: 'small',
      rangeM: 5, // very close -> high power
      azimuthDeg: 60, // outside 45 deg FOV
      heightM: 0.5,
      rcsM2: 5.0,
    };
    const evalResult = evaluateTarget(closeOutside, radar);
    expect(evalResult.state).toBe('outside_fov');
    expect(evalResult.stateLabel).toBe('Outside FOV');
  });

  it('classifies target inside FOV but below power threshold as "below_threshold"', () => {
    const farSmall: TargetDefinition = {
      id: 't-below',
      name: 'Far Low-RCS Target',
      kind: 'low_rcs',
      rangeM: 280, // very far
      azimuthDeg: 10, // inside FOV
      heightM: 0.5,
      rcsM2: 0.001, // tiny RCS
    };
    const evalResult = evaluateTarget(farSmall, radar);
    expect(evalResult.inFov).toBe(true);
    expect(evalResult.powerSufficient).toBe(false);
    expect(evalResult.state).toBe('below_threshold');
    expect(evalResult.stateLabel).toBe('Below threshold');
  });

  it('classifies target inside FOV and above sensitivity as "detected"', () => {
    const boresightTarget: TargetDefinition = {
      id: 't-detected',
      name: 'Standard Obstacle',
      kind: 'large',
      rangeM: 30,
      azimuthDeg: 0,
      heightM: 0.5,
      rcsM2: 2.0,
    };
    const evalResult = evaluateTarget(boresightTarget, radar);
    expect(evalResult.inFov).toBe(true);
    expect(evalResult.powerSufficient).toBe(true);
    expect(evalResult.state).toBe('detected');
    expect(evalResult.stateLabel).toBe('Detected');
  });
});

describe('6. Blind-Zone Determinism & Spatial Conversions', () => {
  const radar: RadarConfig = {
    frequencyGHz: 77,
    transmitPowerDbm: 10,
    receiverSensitivityDbm: -85,
    horizontalHpbwDeg: 90,
    verticalHpbwDeg: 20,
    aggregateLossesDb: 3,
    antennaEfficiency: 0.65,
  };

  it('produces identical blind-zone metrics on repeated runs', () => {
    const run1 = evaluateTestGrid(radar);
    const run2 = evaluateTestGrid(radar);

    expect(run1.metrics.blindZonePercent).toBe(run2.metrics.blindZonePercent);
    expect(run1.metrics.failedSamples).toBe(run2.metrics.failedSamples);
    expect(run1.cells.length).toBe(run2.cells.length);
  });

  it('round-trips spherical to local Cartesian coordinates within 1e-9', () => {
    const ranges = [10, 50, 120];
    const azimuths = [-45, 0, 30, 60];
    const elevations = [-5, 0, 10];

    for (const r of ranges) {
      for (const az of azimuths) {
        for (const el of elevations) {
          const cart = sphericalToLocalCartesian(r, az, el);
          const sph = localCartesianToSpherical(cart.x, cart.y, cart.z);
          expect(sph.rangeM).toBeCloseTo(r, 6);
          expect(sph.azimuthDeg).toBeCloseTo(az, 6);
          expect(sph.elevationDeg).toBeCloseTo(el, 6);
        }
      }
    }
  });

  it('sweeps HPBW deterministically and produces valid monotonicity in peak gain', () => {
    const sweep = runBeamwidthSweep(radar, []);
    expect(sweep.length).toBeGreaterThan(5);
    for (let i = 0; i < sweep.length - 1; i++) {
      expect(sweep[i].peakGainDbi).toBeGreaterThan(sweep[i + 1].peakGainDbi);
      expect(sweep[i].boresightDetectionRangeM).toBeGreaterThan(
        sweep[i + 1].boresightDetectionRangeM
      );
    }
  });
});
