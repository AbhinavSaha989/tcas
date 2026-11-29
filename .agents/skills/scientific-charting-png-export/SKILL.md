---
name: scientific-charting-png-export
description: Enforce publication-grade scientific charting (polar radiation patterns, log-scale dBm axes, -3 dB markers, narrow-vs-wide baseline overlays) and high-DPI PNG export for the railway radar simulation. Use whenever building or modifying charts, plots, or image export utilities.
---

# Scientific Charting & High-DPI Export

## Required Plots (Single Source of Truth)
All plots must consume live outputs from the deterministic TypeScript RF engine (`src/engine/`). Never use hard-coded arrays.
1. **Polar Radiation Pattern**: Normalized gain (linear or dB) vs. horizontal angle (-90 deg to +90 deg), with radial rings and -3 dB reference circle.
2. **Gain vs. Angle (Cartesian)**: Main lobe curve with explicit vertical markers at `+/- theta_3dB` (HPBW/2) and horizontal -3 dB line. Explicitly label whether Y-axis is normalized power gain or absolute gain (dBi).
3. **Detection Range vs. Angle**: Maximum range (m) at which the stated reference target meets receiver sensitivity across azimuth.
4. **Blind-Zone Percentage vs. Beamwidth**: Sweep curve across configured HPBW values (e.g., 30 deg to 150 deg), annotated with grid bounds and reference RCS.
5. **Received Power vs. Distance**: Power (dBm) vs. range (m) illustrating the 1/R^4 radar equation roll-off, with a horizontal dashed line for receiver sensitivity threshold.
6. **Baseline Overlay**: Support overlaying a saved narrow-beam baseline (e.g., 30 deg HPBW) alongside the live wide-beam curve using distinct line styles (solid vs. dashed) as well as color.

## High-DPI PNG Export Rules
- Render or serialize SVG/Canvas charts at `devicePixelRatio >= 2` (or 2x–3x scale factor) for crisp academic report figures.
- Include title, axis labels with explicit units (deg, dBi, dBm, m, %), legend, and a compact footer stamp (frequency, Pt, reference RCS, sensitivity, model version) inside the exported PNG.
- Support optional light-background export mode for printing in academic PDFs/Word documents while keeping the live dashboard dark-themed.

## Verification Checklist
- [ ] Every axis has an explicit unit label and readable tick marks.
- [ ] Baseline and live curves are distinguishable without relying on color alone (solid vs. dashed).
- [ ] Exported PNGs are sharp (2x+ DPI) and include scenario assumptions in the caption/footer.
