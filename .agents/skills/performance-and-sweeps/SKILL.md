---
name: performance-and-sweeps
description: Keep Three.js rendering, blind-zone ground overlays, and beamwidth sweeps smooth at desktop frame rates without blocking React UI updates. Use whenever optimizing 3D meshes, grid overlays, animation loops, or sweep computations.
---

# 3D Performance & Sweep Responsiveness

## Rendering Guidelines
1. **Lightweight Geometry**: Keep the locomotive, rails, sleepers, and targets low-poly; use `InstancedMesh` for repeated elements (rail sleepers, distance markers, and blind-zone ground-grid cells) instead of spawning hundreds of individual React `<mesh>` elements.
2. **Avoid Geometry Thrashing**: When HPBW or parameters change via sliders, update mesh transforms, shader uniforms, or existing buffer attributes rather than disposing and recreating geometries/materials on every frame.
3. **Isolate 3D Animation Loops**: Drive optional train motion and smooth beam-boundary transitions inside `useFrame` refs without triggering React component re-renders on every animation frame.
4. **Non-Blocking Sweeps**:
   - Keep default ground-grid resolution fast enough for real-time single-beamwidth updates.
   - For multi-beamwidth sweeps ("Run beamwidth sweep"), memoize invariants (e.g., wavelength, target coordinates, grid sample positions) outside the beamwidth loop so sweeps complete in milliseconds without freezing the UI thread.
5. **Resource Cleanup**: Properly dispose custom geometries, materials, and textures on unmount to prevent WebGL memory leaks during hot reloads or scenario resets.

## Verification Checklist
- [ ] Sleepers and blind-zone grid cells use `InstancedMesh` or a single shader/merged mesh.
- [ ] Dragging the HPBW slider updates the 3D beam and live metrics smoothly without frame drops.
- [ ] No `setState` calls occur inside `useFrame`.
