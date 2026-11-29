---
name: railway-kinematics-timestep
description: Enforce deterministic fixed-timestep kinematics, dt clamping, play/pause/reset state management, and rigid parent-child mounting for optional locomotive motion in React Three Fiber. Use whenever implementing or debugging train movement or animation loops.
---

# Railway Kinematics & Deterministic Time-Stepping

## Time-Stepping & Motion Rules
1. **Clamp Frame Delta (`dt`)**: Inside `useFrame((_, delta))`, clamp `dt = Math.min(delta, 0.05)` so switching browser tabs or frame hiccups never teleport the locomotive past obstacles.
2. **Fixed-Timestep Accumulator (for reproducible trajectories)**:
   - Step locomotive position using a fixed step (e.g., `FIXED_DT = 1 / 60` s) when simulation playback is active (`isPlaying === true`).
   - Support `Play`, `Pause`, and `Reset` (returning train position `z = 0`, velocity to initial configured speed, and simulation time `t = 0`).
3. **Rigid Parent-Child Hierarchy**:
   - Mount the radar radome, boresight centerline, local coordinate axes, and 3D beam volume as children of the locomotive `<group>` so they move as one rigid body without floating-point drift.
4. **Decoupled React Updates**:
   - Update Three.js `<group>` refs directly inside `useFrame`.
   - Throttle or selectively sync UI numeric readouts (e.g., 10–15 Hz or via transient Zustand subscribers) so 60 FPS animation never triggers full React dashboard re-renders on every frame.

## Verification Checklist
- [ ] Tabbing away and returning does not cause the locomotive to jump.
- [ ] Pausing freezes locomotive position and live target ranges cleanly; Reset restores exact initial state.
- [ ] Antenna radome and beam volume stay locked to the locomotive roof at all speeds.
