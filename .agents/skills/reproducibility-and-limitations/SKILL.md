---
name: reproducibility-and-limitations
description: Enforce reproducible CSV, JSON, and PNG exports with full scenario metadata and explicit v1 engineering limitations. Use whenever building export utilities, status strips, help dialogs, or report-ready outputs.
---

# Reproducibility, Exports & Scope Boundaries

## Browser-Side Exports
1. **Target & Sweep CSV Export**:
   - Per-target rows: beamwidth (deg), target range (m), horizontal angle (deg), height (m), RCS (m^2 & dBsm), antenna gain (dBi), received power (dBm), sensitivity threshold (dBm), detection status.
   - Summary rows: tested beamwidth, peak gain (dBi), boresight detection range (m), blind-zone percentage (%), detected/undetected counts.
2. **Scenario JSON Export / Import**:
   - Save and reload complete scenario parameters (RF config, antenna model, targets, test-grid bounds/resolution, baseline config) so any academic run is 100% reproducible.
3. **Chart PNG Export**:
   - Allow every analytical plot to be downloaded as a clean, labeled PNG suitable for inclusion in a B.Tech project report.
4. **Mandatory Export Metadata**:
   - Model version, ISO-8601 timestamp, units for every quantity, grid bounds and spacing, reference RCS, receiver threshold, and antenna pattern assumption.

## Mandatory v1 Scope & Limitations Disclosure
Display clearly in the status strip, help/about modal, and export metadata that this application is an **idealized engineering simulation, not a railway-certified safety system**, and that v1 explicitly omits:
- Full-wave 3D electromagnetic field solving and physical antenna-element geometry
- Multipath propagation from rails, ground, bridges, or train bodies
- Weather attenuation (rain/fog), clutter maps, Doppler processing, and waveform/CFAR effects
- Train-to-train communications, signalling integration, or real-world operational control

## Verification Checklist
- [ ] CSV and JSON exports include model version, timestamp, units, grid resolution, and assumptions.
- [ ] Re-importing an exported JSON reproduces the exact metrics and target states.
- [ ] Idealized-simulation disclaimer and v1 limitations are visible in the UI and export metadata.
