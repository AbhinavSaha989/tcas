/**
 * Simulation Data Types & Interfaces
 * Pure TypeScript - Zero external or DOM dependencies
 */

export interface RadarConfig {
  frequencyGHz: number; // e.g. 77 GHz
  transmitPowerDbm: number; // e.g. 20 dBm (100 mW)
  receiverSensitivityDbm: number; // e.g. -110 dBm (typical FMCW with processing gain)
  horizontalHpbwDeg: number; // 30° to 150°, default 90°
  verticalHpbwDeg: number; // 10° to 30°, default 20°
  aggregateLossesDb: number; // e.g. 3 dB
  antennaEfficiency: number; // e.g. 0.65
  angularFovHorizDeg?: number; // optional explicit FOV, defaults to horizontalHpbwDeg
  angularFovVertDeg?: number; // optional explicit FOV, defaults to verticalHpbwDeg
}

export type TargetKind = 'large' | 'small' | 'low_rcs' | 'custom';

export type DetectionState = 'detected' | 'below_threshold' | 'outside_fov';

export interface TargetDefinition {
  id: string;
  name: string;
  kind: TargetKind;
  rangeM: number; // Distance from radar along track boresight (or radial)
  azimuthDeg: number; // Angle relative to boresight (-90 to +90)
  heightM: number; // Elevation height above ground / rail head
  rcsM2: number; // Radar cross section in m²
  // Derived coordinates in world frame
  worldX?: number;
  worldY?: number;
  worldZ?: number;
}

export interface TargetEvaluation {
  id: string;
  name: string;
  kind: TargetKind;
  rangeM: number;
  azimuthDeg: number;
  elevationDeg: number;
  rcsM2: number;
  rcsDbsm: number;
  antennaGainDbi: number;
  receivedPowerDbm: number;
  sensitivityThresholdDbm: number;
  snrMarginDb: number; // Pr_dBm - sensitivity_dBm
  state: DetectionState;
  stateLabel: string;
  inFov: boolean;
  powerSufficient: boolean;
  relativePos: { x: number; y: number; z: number };
}

export interface TestGridConfig {
  minRangeM: number; // e.g. 2 m
  maxRangeM: number; // e.g. 120 m
  lateralWidthM: number; // e.g. 40 m (+/- 20 m)
  gridStepM: number; // e.g. 2 m
  referenceRcsM2: number; // e.g. 1.0 m² (0 dBsm)
  referenceHeightM: number; // e.g. 0.5 m
}

export interface GridCell {
  x: number; // lateral
  z: number; // forward
  rangeM: number;
  azimuthDeg: number;
  receivedPowerDbm: number;
  isCovered: boolean; // in FOV AND Pr >= sensitivity
  inFov: boolean;
  powerSufficient: boolean;
}

export interface BlindZoneMetrics {
  totalEvaluatedSamples: number;
  failedSamples: number;
  coveredSamples: number;
  blindZonePercent: number;
  testRegionBounds: {
    minRangeM: number;
    maxRangeM: number;
    lateralWidthM: number;
    gridStepM: number;
  };
  referenceRcsM2: number;
  referenceHeightM: number;
  receiverSensitivityDbm: number;
  hpbwHorizDeg: number;
  hpbwVertDeg: number;
}

export interface SweepPoint {
  hpbwDeg: number;
  peakGainDbi: number;
  boresightDetectionRangeM: number;
  blindZonePercent: number;
  detectedCount: number;
  totalTargetCount: number;
}

export interface ScenarioSnapshot {
  version: string;
  timestamp: string;
  radar: RadarConfig;
  targets: TargetDefinition[];
  testGrid: TestGridConfig;
  trainSpeedMps: number;
  trainPositionM: number;
  displayRangeM: number;
  baseline?: {
    radar: RadarConfig;
    metrics: BlindZoneMetrics;
    targets: TargetEvaluation[];
  };
}
