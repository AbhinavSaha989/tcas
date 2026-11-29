---
name: r3f-railway-scene-conventions
description: Enforce 3D railway scene hierarchy, visual design system, antenna mounting, beam volume rendering, target state accessibility, and camera presets in Three.js / React Three Fiber. Use whenever building or editing 3D scene components, dashboard layout, or visual overlays.
---

# R3F Railway Scene Conventions

## Workspace Layout & Theme
- Dark engineering dashboard theme (dark navy or charcoal workspace, neutral metallic greys for train/track, restrained detail, explicit units on all controls).
- **3D Viewport**: 65–70% of workspace (dominant visual focus).
- **Control Panel**: 30–35% beside viewport (beamwidth, RF parameters, targets, visual toggles, playback).
- **Results Panel**: Below viewport or collapsible (live metrics, charts, baseline comparison, exports).
- **Status Strip**: Bottom edge (units, model assumptions, simulation state).

## 3D Scene Requirements
1. **Railway Environment**: Straight, level track with two rails, sleepers, ballast, ground plane, metre grid/scale, and distance markers extending far enough ahead to show the full sensing region.
2. **Locomotive & Antenna**:
   - Simplified, recognizable low-poly locomotive (no unnecessary photorealism).
   - Visible forward-facing radar radome/antenna mounted near the front roof with a bright cyan/white marker, boresight centreline, optional local coordinate axes, and a clear mounting-position label.
   - Antenna, boresight, and beam volume must remain rigidly attached to the locomotive if optional train motion (play/pause/reset) is enabled.
3. **Beam & Detection Volume**:
   - Translucent 3D sector (blue/cyan) originating at the antenna, strongest near boresight with a smooth intensity gradient.
   - Never render the beam as a solid, hard-edged physical wall.
   - Horizontal spread updates live with HPBW (30–150 deg, default 90 deg); vertical beamwidth is separately defined and fixed initially (10–30 deg, default 20 deg).
   - Clearly distinguish the antenna angular FOV from the calculated above-threshold detection region.
4. **Display Range vs. Detection Range**:
   - Display Range (50–300 m) controls only viewport/scene extent and grid visibility; it must never alter physical RF detectability.
5. **Targets & Accessibility**:
   - Support multiple target types (large, small, low-RCS) with editable range, horizontal angle, height, and RCS, plus add/remove/reposition/reset actions.
   - Clicking a target opens a readout (coordinates, range, angle, RCS, received power, detection state) and highlights its line of sight.
   - Never rely on color alone—pair color with text labels, icons, or distinct outlines:
     - `Detected`: Green marker + "Detected" label
     - `Below threshold`: Amber marker + "Below threshold" label
     - `Outside FOV`: Red/muted-red marker + "Outside FOV" label
6. **Camera**: Orbit, zoom, and pan plus preset views: Three-Quarter Front (default), Front, Top-Down, and Side.

## Verification Checklist
- [ ] Antenna and beam move with the locomotive when train motion is active.
- [ ] Changing Display Range does not change target detection states or maximum detection range.
- [ ] Beam volume is translucent with centreline/boundaries, not an opaque hard-edged cone.
- [ ] All target states include both color and text/icon indicators.
