import { TargetDefinition, TargetKind } from './types';
import { targetSphericalToWorld } from './coords';

const OBSTACLE_NAMES = [
  'Trackside Debris',
  'Stalled Maintenance Cart',
  'Fallen Tree Branch',
  'Corridor Signal Box',
  'Metal Rail Plate',
  'Track Warning Marker',
  'Clearance Hazard',
  'Inspection Trolley',
  'Stray Ballast Pile',
  'Equipment Crate',
];

/**
 * Generates a random target ahead of the train along the railway corridor.
 * Randomizes range, azimuth, obstacle kind, and RCS.
 */
export function generateRandomTargetAhead(
  trainZ: number,
  index: number
): TargetDefinition {
  // Random range ahead of train: 65m to 130m
  const rangeM = Math.round(65 + Math.random() * 65);

  // Random azimuth:
  // 35% near boresight (-12° to +12°)
  // 40% mid corridor (-38° to +38°)
  // 25% wide edge / outside beam (-65° to +65°)
  const r = Math.random();
  let azimuthDeg: number;
  if (r < 0.35) {
    azimuthDeg = Number(((Math.random() - 0.5) * 20).toFixed(1));
  } else if (r < 0.75) {
    azimuthDeg = Number(((Math.random() - 0.5) * 65).toFixed(1));
  } else {
    const sign = Math.random() > 0.5 ? 1 : -1;
    azimuthDeg = Number((sign * (36 + Math.random() * 32)).toFixed(1));
  }

  // Kind and RCS distribution
  let kind: TargetKind = 'small';
  let rcsM2 = 1.0;
  const kindRoll = Math.random();
  if (kindRoll < 0.35) {
    kind = 'large';
    rcsM2 = Number((2.0 + Math.random() * 2.5).toFixed(2));
  } else if (kindRoll < 0.75) {
    kind = 'small';
    rcsM2 = Number((0.6 + Math.random() * 1.2).toFixed(2));
  } else {
    kind = 'low_rcs';
    rcsM2 = Number((0.02 + Math.random() * 0.15).toFixed(3));
  }

  const name = `${OBSTACLE_NAMES[Math.floor(Math.random() * OBSTACLE_NAMES.length)]} #${index}`;
  const heightM = 0.5;

  const world = targetSphericalToWorld(rangeM, azimuthDeg, heightM, trainZ);

  return {
    id: `p-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name,
    kind,
    rangeM,
    azimuthDeg,
    heightM,
    rcsM2,
    worldX: world.x,
    worldY: world.y,
    worldZ: world.z,
  };
}
