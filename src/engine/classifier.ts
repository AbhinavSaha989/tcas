/**
 * Target Evaluation & Classification
 * Evaluates FOV and received power threshold strictly independently.
 */

import {
  RadarConfig,
  TargetDefinition,
  TargetEvaluation,
  DetectionState,
} from './types';
import { calculateReceivedPower } from './radar';
import { calculateGainDbi } from './antenna';
import { m2ToDbsm } from './units';
import {
  Vector3D,
  DEFAULT_ANTENNA_MOUNT,
  worldTargetToAntennaLocal,
  localCartesianToSpherical,
  sphericalToLocalCartesian,
} from './coords';

export function evaluateTarget(
  target: TargetDefinition,
  radar: RadarConfig,
  locomotivePos: Vector3D = { x: 0, y: 0, z: 0 },
  antennaOffset: Vector3D = DEFAULT_ANTENNA_MOUNT
): TargetEvaluation {
  // If target has explicit range and azimuth, compute relative coordinates
  let relVec: Vector3D;
  let rangeM = target.rangeM;
  let azimuthDeg = target.azimuthDeg;
  let elevationDeg = 0;

  if (target.worldX !== undefined && target.worldZ !== undefined) {
    // Target has fixed world coordinates
    const targetWorld: Vector3D = {
      x: target.worldX,
      y: target.worldY ?? target.heightM,
      z: target.worldZ,
    };
    relVec = worldTargetToAntennaLocal(targetWorld, locomotivePos, antennaOffset);
    const sph = localCartesianToSpherical(relVec.x, relVec.y, relVec.z);
    rangeM = sph.rangeM;
    azimuthDeg = sph.azimuthDeg;
    elevationDeg = sph.elevationDeg;
  } else {
    // Relative to antenna boresight
    const local = sphericalToLocalCartesian(target.rangeM, target.azimuthDeg, 0);
    // Add height offset relative to antenna
    local.y = target.heightM - antennaOffset.y;
    relVec = local;
    const sph = localCartesianToSpherical(relVec.x, relVec.y, relVec.z);
    rangeM = sph.rangeM;
    azimuthDeg = sph.azimuthDeg;
    elevationDeg = sph.elevationDeg;
  }

  // 1. Angular FOV membership check
  // Angular FOV default is the horizontal HPBW (or explicitly configured FOV)
  const horizFov = radar.angularFovHorizDeg ?? radar.horizontalHpbwDeg;
  const vertFov = radar.angularFovVertDeg ?? radar.verticalHpbwDeg;

  const inHorizFov = Math.abs(azimuthDeg) <= horizFov / 2;
  const inVertFov = Math.abs(elevationDeg) <= vertFov / 2;
  const inFov = inHorizFov && inVertFov;

  // 2. Received power calculation
  const radarReturn = calculateReceivedPower(
    radar,
    rangeM,
    azimuthDeg,
    elevationDeg,
    target.rcsM2
  );

  const gainDbi = calculateGainDbi(
    azimuthDeg,
    elevationDeg,
    radar.horizontalHpbwDeg,
    radar.verticalHpbwDeg,
    radar.antennaEfficiency
  );

  const powerSufficient = radarReturn.receivedPowerDbm >= radar.receiverSensitivityDbm;
  const snrMarginDb = radarReturn.receivedPowerDbm - radar.receiverSensitivityDbm;

  // 3. Independent Classification Rules
  let state: DetectionState;
  let stateLabel: string;

  if (!inFov) {
    state = 'outside_fov';
    stateLabel = 'Outside FOV';
  } else if (!powerSufficient) {
    state = 'below_threshold';
    stateLabel = 'Below threshold';
  } else {
    state = 'detected';
    stateLabel = 'Detected';
  }

  return {
    id: target.id,
    name: target.name,
    kind: target.kind,
    rangeM,
    azimuthDeg,
    elevationDeg,
    rcsM2: target.rcsM2,
    rcsDbsm: m2ToDbsm(target.rcsM2),
    antennaGainDbi: gainDbi,
    receivedPowerDbm: radarReturn.receivedPowerDbm,
    sensitivityThresholdDbm: radar.receiverSensitivityDbm,
    snrMarginDb,
    state,
    stateLabel,
    inFov,
    powerSufficient,
    relativePos: relVec,
  };
}
