---
name: rf-radar-math-guard
description: Enforce physically consistent antenna gain patterns, monostatic radar equation math, unit conversions, and single-source-of-truth calculations for the 3D railway radar simulation. Use whenever writing or modifying RF formulas, gain models, target detection logic, or analytical chart data.
---

# RF & Radar Math Guard

## Core Rules
1. **Unit Conversion Before Math**: Always convert dBm, dBi, dB, and dBsm to linear units before evaluating radar or gain equations, then convert outputs back to dBm/dBi for display.
   - `P_W = 10 ** ((P_dBm - 30) / 10)`
   - `G_lin = 10 ** (G_dBi / 10)`
   - `sigma_m2 = 10 ** (sigma_dBsm / 10)`
   - `L_lin = 10 ** (L_dB / 10)`
2. **Gaussian Main-Lobe Pattern**: Use the documented idealized power pattern for v1:
   - `G(theta) / G0 = exp(-4 * ln(2) * (theta / theta_3dB)^2)`
   - `theta` is the angular offset from boresight.
   - `theta_3dB` is the half-power angle (half of the full 3 dB HPBW). Verify that at `theta = +/- theta_3dB`, normalized power equals `0.5` (-3 dB).
   - Never assume a uniform/top-hat cone unless explicitly selected as a comparison mode.
   - Always label whether plotted gain is normalized power gain or absolute gain in dBi.
3. **Gain vs. Beamwidth Trade-Off**: Widening the horizontal beamwidth must reduce peak antenna gain `G0` according to the documented directivity/beamwidth model (e.g., inverse relationship with horizontal and vertical beamwidths). Never assume widening a beam increases detection range.
4. **Monostatic Radar Equation**:
   - `Pr = (Pt * Gt * Gr * lambda^2 * sigma) / ((4 * pi)^3 * R^4 * L)`
   - `lambda = c / f` where `c = 299792458 m/s`.
   - Because the same antenna is used for transmit and receive, the angle-dependent gain `G(theta)` applies to both `Gt` and `Gr`.
5. **Separate FOV and Power Threshold Checks**:
   - Evaluate angular field-of-view (FOV) membership and received-power threshold (`Pr >= P_sensitivity`) independently.
   - Classification rules:
     - Outside angular FOV -> `Outside FOV` (even if close to the train and high power).
     - Inside angular FOV and `Pr < P_sensitivity` -> `Below threshold`.
     - Inside angular FOV and `Pr >= P_sensitivity` -> `Detected`.
6. **No Hard-Coded Chart Data**: All plots (polar pattern, gain vs. angle, detection range vs. angle, blind-zone % vs. beamwidth, received power vs. distance) must compute values directly from the deterministic simulation engine used by the 3D scene.

## Verification Checklist
- [ ] All dB/dBm/dBsm inputs are converted to linear units prior to multiplication/division.
- [ ] `theta_3dB` is half of the full HPBW, and `G(theta_3dB)/G0 === 0.5`.
- [ ] Widening HPBW reduces peak gain `G0` and boresight detection range under fixed `Pt`, `f`, `sigma`, `L`, and sensitivity.
- [ ] Target states strictly distinguish `Detected`, `Below threshold`, and `Outside FOV`.
- [ ] Zero hard-coded illustrative arrays remain in chart components.
