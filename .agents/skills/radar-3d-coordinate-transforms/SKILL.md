---
name: radar-3d-coordinate-transforms
description: Enforce consistent spatial coordinate conventions between the RF spherical radar model (range R, azimuth theta, elevation phi) and Three.js right-handed Y-up world/local space. Use whenever converting target positions, orienting the antenna boresight, or transforming beam geometry.
---

# Radar 3D Coordinate Systems & Math

## Canonical Coordinate Convention
Define and document one canonical convention across both `src/engine/` and `src/scene/`:
- **Three.js World Frame (Right-Handed Y-Up)**:
  - `+Z` (or `-Z`, choose once and lock in `src/engine/coords.ts`): Forward along the straight railway track.
  - `+Y`: Vertical up (height above rail head / ground plane, in metres).
  - `+X`: Lateral right (perpendicular to track centerline, in metres).
- **Antenna Local Frame**:
  - Origin at the mounted radar radome `(0, antennaHeight, antennaForwardOffset)` in locomotive local space.
  - Boresight along the forward axis (`theta = 0 deg`, `phi = 0 deg`).
  - Horizontal azimuth `theta` in degrees: positive to starboard/right, negative to port/left (or strictly consistent with `atan2(dx, dz)`).
  - Vertical elevation `phi` in degrees: positive upward (`atan2(dy, sqrt(dx^2 + dz^2))`).

## Required Conversion Helpers (`src/engine/coords.ts`)
- `sphericalToLocalCartesian(rangeM, azimuthDeg, elevationDeg) -> { x, y, z }`
- `localCartesianToSpherical(x, y, z) -> { rangeM, azimuthDeg, elevationDeg }`
- `worldTargetToAntennaLocal(targetWorldPos, locomotivePos, antennaMountOffset) -> { x, y, z }`
- Always convert degrees to radians at the math boundary and keep all UI/export angles in degrees.

## Moving Locomotive Invariant
- When optional train motion is enabled, target range `R` and azimuth `theta` MUST be evaluated relative to the **live antenna world position**, not the initial track origin `(0, 0, 0)`.

## Verification Checklist
- [ ] A target at `azimuth = 0 deg` sits strictly on the boresight centerline.
- [ ] `sphericalToLocalCartesian` and `localCartesianToSpherical` round-trip to within `1e-9`.
- [ ] Moving the locomotive updates relative target range and azimuth accurately.
