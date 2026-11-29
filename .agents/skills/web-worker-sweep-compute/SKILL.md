---
name: web-worker-sweep-compute
description: Offload dense blind-zone ground-grid evaluations and multi-beamwidth parameter sweeps to Web Workers so Three.js rendering and React controls stay responsive. Use whenever implementing high-resolution grid sampling or batch beamwidth sweeps.
---

# Off-Main-Thread Compute (Web Workers)

## When to Offload
- Single-beamwidth updates on a coarse default grid (e.g., <= 2,500 cells) can run synchronously in `< 2 ms` on the main thread.
- Dense ground grids (> 5,000 cells) or full multi-beamwidth sweeps ("Run beamwidth sweep") should execute in a dedicated module Web Worker (Vite `new Worker(new URL('./sweep.worker.ts', import.meta.url), { type: 'module' })`).

## Implementation Guidelines
1. **Pure Engine Reuse**: Import directly from `src/engine/` inside the worker—never duplicate RF formulas in worker files.
2. **TypedArray Transfers**: For large blind-zone overlays, pack grid pass/fail flags or received power values into `Uint8Array` / `Float32Array` and transfer the underlying `ArrayBuffer` (zero-copy) back to the main thread for `InstancedMesh` color updates.
3. **Request Cancellation / Sequence IDs**: Attach an incrementing `jobId` to each worker request and discard stale responses if the user drags a slider faster than the worker finishes.
4. **Graceful Fallback**: Keep the synchronous engine entry point callable for Vitest unit tests (Node environment without Web Workers).

## Verification Checklist
- [ ] Running a beamwidth sweep never freezes 3D camera orbiting.
- [ ] Stale sweep responses are ignored when parameters change mid-calculation.
- [ ] Worker reuses `src/engine/` functions with zero formula duplication.
