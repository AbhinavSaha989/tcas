/**
 * Radar 3D Coordinate Transforms & Math
 * Canonical convention:
 * Three.js World Frame: Right-Handed Y-up:
 *   +Z: Forward along railway track
 *   +Y: Vertical up above rail head / ground plane
 *   +X: Lateral right (perpendicular to track centerline)
 *
 * Antenna Local Frame:
 *   Origin: mounted radar radome (trainX, trainY + mountHeight, trainZ + mountOffset)
 *   Boresight: theta = 0°, phi = 0° (pointing +Z forward)
 *   Azimuth theta: positive to right (+X), negative to left (-X)
 *   Elevation phi: positive upward (+Y)
 */

import { degToRad, radToDeg } from './units';

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface SphericalCoord {
  rangeM: number;
  azimuthDeg: number;
  elevationDeg: number;
}

export const DEFAULT_ANTENNA_MOUNT: Vector3D = {
  x: 0,
  y: 3.5, // Front roof height of locomotive above rails
  z: 3.0, // Forward nose offset relative to locomotive center
};

/**
 * Convert range, azimuth, and elevation to antenna-local Cartesian coordinates (x, y, z)
 */
export function sphericalToLocalCartesian(
  rangeM: number,
  azimuthDeg: number,
  elevationDeg: number
): Vector3D {
  const thetaRad = degToRad(azimuthDeg);
  const phiRad = degToRad(elevationDeg);
  const cosPhi = Math.cos(phiRad);

  return {
    x: rangeM * cosPhi * Math.sin(thetaRad),
    y: rangeM * Math.sin(phiRad),
    z: rangeM * cosPhi * Math.cos(thetaRad),
  };
}

/**
 * Convert antenna-local Cartesian vector (dx, dy, dz) to spherical coordinates
 */
export function localCartesianToSpherical(x: number, y: number, z: number): SphericalCoord {
  const horizontalDist = Math.sqrt(x * x + z * z);
  const rangeM = Math.sqrt(x * x + y * y + z * z);

  if (rangeM < 1e-9) {
    return { rangeM: 0, azimuthDeg: 0, elevationDeg: 0 };
  }

  // atan2(dx, dz): 0 at +Z (boresight), positive at +X (right), negative at -X (left)
  const azimuthDeg = radToDeg(Math.atan2(x, z));
  // Elevation angle from horizontal XZ plane
  const elevationDeg = radToDeg(Math.atan2(y, horizontalDist));

  return { rangeM, azimuthDeg, elevationDeg };
}

/**
 * Transform a target in world coordinates relative to the antenna's live world position
 */
export function worldTargetToAntennaLocal(
  targetWorld: Vector3D,
  locomotiveWorldPos: Vector3D,
  antennaOffset: Vector3D = DEFAULT_ANTENNA_MOUNT
): Vector3D {
  return {
    x: targetWorld.x - (locomotiveWorldPos.x + antennaOffset.x),
    y: targetWorld.y - (locomotiveWorldPos.y + antennaOffset.y),
    z: targetWorld.z - (locomotiveWorldPos.z + antennaOffset.z),
  };
}

/**
 * Compute fixed world coordinates for an obstacle from initial range, azimuth, and height
 */
export function targetSphericalToWorld(
  rangeM: number,
  azimuthDeg: number,
  heightM: number,
  trainZ: number = 0,
  antennaOffset: Vector3D = DEFAULT_ANTENNA_MOUNT
): Vector3D {
  const local = sphericalToLocalCartesian(rangeM, azimuthDeg, 0);
  return {
    x: antennaOffset.x + local.x,
    y: heightM,
    z: trainZ + antennaOffset.z + local.z,
  };
}
