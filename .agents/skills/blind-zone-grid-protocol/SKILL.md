---
name: blind-zone-grid-protocol
description: Standardize test-region bounds, ground-plane grid sampling, blind-zone percentage calculation, and narrow-vs-wide baseline comparisons. Use whenever implementing or modifying blind-zone metrics, ground overlays, or beamwidth sweeps.
---

# Blind-Zone Grid Protocol

## Definition & Calculation
1. **Explicit Test Region**: Define a deterministic forward test region ahead of the locomotive (min/max range, lateral width or angular bounds, and uniform grid spacing in metres).
2. **Sample Coverage Criterion**: A grid sample counts as **covered** if and only if:
   - It lies within the configured angular FOV, AND
   - Its calculated received power `Pr` for the stated reference target (fixed reference RCS and target height) meets or exceeds the receiver sensitivity threshold.
3. **Blind-Zone Formula**:
   - `blindZonePercent = (failedSamples / totalEvaluatedSamples) * 100`
4. **Scenario-Specific Disclosure**: Always display and export the following alongside any blind-zone percentage:
   - Test-region bounds and grid spacing (m)
   - Reference target RCS (m^2 / dBsm) and height (m)
   - Receiver sensitivity threshold (dBm)
   - Antenna gain model and HPBW (deg)
   - Never present blind-zone percentage as a universal property of the antenna.

## Baseline & Sweep Comparisons
- All baseline comparisons (e.g., 30 deg narrow-beam baseline vs. 90 deg wide-beam) and beamwidth sweeps (30 deg to 150 deg) must hold frequency, transmit power, reference RCS, receiver threshold, aggregate losses, and test-grid geometry strictly identical.
- Provide a saved baseline snapshot so live changes can be compared side-by-side against the narrow-beam reference.

## Verification Checklist
- [ ] Grid bounds, spacing, reference RCS, height, and threshold are surfaced in both UI tooltips and exports.
- [ ] Baseline comparisons lock all non-beamwidth parameters identically.
- [ ] Blind-zone overlay cells match the exact pass/fail array used to compute the reported percentage.
