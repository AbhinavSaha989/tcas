---
name: rf-engine-tests
description: Enforce architectural separation and unit testing of the deterministic TypeScript RF and blind-zone simulation engine before wiring React UI or 3D components. Use whenever creating, refactoring, or validating calculation modules.
---

# RF Engine Architecture & Verification

## Architectural Separation
- Place all numerical functions (dB conversions, wavelength, Gaussian gain pattern, monostatic radar equation, max detection range solver, target classifier, grid sampler, and beamwidth sweep runner) in a pure, deterministic TypeScript module (e.g., `src/engine/`) with **zero imports from React, Three.js, or browser DOM APIs**.
- Keep data structures plain JSON-serializable objects so outputs can be independently verified in Python or compared against CST/HFSS pattern exports later.

## Required Unit Tests
Before connecting new math to the UI or 3D scene, write and run unit tests covering:
1. **Unit Conversions**: dBm <-> W, dBi <-> linear, dBsm <-> m^2 round-trip accuracy.
2. **Antenna Pattern**: `G(0)/G0 === 1`, `G(theta_3dB)/G0 === 0.5` (-3 dB), symmetry `G(theta) === G(-theta)`.
3. **Radar Equation Scaling**:
   - Doubling target range `R` decreases `Pr` by `10 * log10(16) ~= 12.041 dB`.
   - Doubling target RCS `sigma` or transmit power `Pt` increases `Pr` by `~3.010 dB`.
4. **Gain/Range Trade-Off**: Widening horizontal HPBW (all else equal) lowers peak gain `G0` and shortens boresight maximum detection range.
5. **Target Classification**:
   - Close-range target outside angular FOV -> `Outside FOV`.
   - In-FOV target with `Pr < sensitivity` -> `Below threshold`.
   - In-FOV target with `Pr >= sensitivity` -> `Detected`.
6. **Blind-Zone Determinism**: Identical scenario inputs produce identical blind-zone percentages and sweep arrays across repeated runs.

## Verification Checklist
- [ ] `src/engine/` compiles and passes all unit tests with no React/Three.js dependencies.
- [ ] All 6 test categories above pass after any formula or model change.
