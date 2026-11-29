---
name: rf-numerical-verification-interop
description: Enforce IEEE-754 numerical safety, Vitest verification against analytical benchmarks, and external data interop schemas for Python/NumPy cross-checking and future CST/HFSS antenna pattern imports. Use whenever adding numerical guards, verification tests, or pattern import/export parsers.
---

# Numerical Verification & External Data Interop

## Numerical Safety Guards
- Guard against division by zero and log of zero:
  - Clamp target range `R >= R_MIN` (e.g., `0.1 m`) before computing `R^4` and `10 * log10(Pr)`.
  - Guard `linearToDb(x)` against `x <= 0` (return `-Infinity` or documented floor, never `NaN`).
  - Validate user inputs (frequency > 0 GHz, HPBW in `[5, 180]` deg, RCS > 0 m^2, grid spacing > 0 m) before running calculations.
- Assert `Number.isFinite(...)` on all exported metrics and chart points.

## Python & CST/HFSS Interoperability
- Design the antenna gain interface as a pluggable provider (`AntennaPatternModel`) so the v1 Gaussian approximation can be swapped for a tabulated 1D/2D pattern without changing the radar equation or blind-zone sampler:
  - Support future import of angle-gain tables (`angle_deg, gain_dBi`) exported from **CST Studio Suite**, **Ansys HFSS**, or **Python/NumPy** scripts with linear/cubic interpolation in dB or linear space.
- Export scenario JSON with explicit field names and SI/RF units so a companion Python script can load the JSON and independently verify every received power and blind-zone percentage to within `1e-6`.

## Verification Checklist
- [ ] No `NaN` or `Infinity` leaks into UI readouts, charts, or CSV/JSON exports.
- [ ] Analytical Vitest benchmarks pass (e.g., exact 12.0412 dB drop on doubling range).
- [ ] Antenna gain evaluation is abstracted behind a clean interface ready for tabulated CST/HFSS imports.
