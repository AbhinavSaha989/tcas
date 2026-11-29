import React from 'react';
import { X, BookOpen, ShieldAlert, CheckCircle, Info } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-3xl w-full p-6 shadow-2xl text-slate-200 text-xs flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold text-slate-100">
              Simulation Physics, Models & v1 Engineering Boundaries
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="py-4 space-y-4 overflow-y-auto custom-scrollbar flex-1 text-slate-300 leading-relaxed">
          {/* Research Questions */}
          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800">
            <h3 className="font-bold text-cyan-400 text-sm mb-1.5 flex items-center gap-2">
              <Info className="w-4 h-4" />
              Core Research Objective
            </h3>
            <p>
              This simulation investigates how widening the horizontal antenna beamwidth (HPBW) on a
              locomotive-mounted forward radar affects track corridor coverage and safety metrics:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-400">
              <li>
                <strong className="text-slate-200">Primary Question:</strong> How does increasing horizontal beamwidth (30° to 150°) reduce blind-zone percentage across the forward track corridor?
              </li>
              <li>
                <strong className="text-slate-200">Secondary Trade-off:</strong> What reduction in peak directivity (G₀) and maximum boresight detection range occurs under fixed transmit power and identical target RCS?
              </li>
            </ul>
          </div>

          {/* Mathematical Formulations */}
          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-2">
            <h3 className="font-bold text-slate-100 text-sm">
              Mathematical Models & Equations
            </h3>
            <div className="font-mono text-[11px] bg-slate-900 p-2.5 rounded border border-slate-800 text-cyan-300">
              Pr = (Pt · Gt · Gr · λ² · σ) / ((4π)³ · R⁴ · L)
            </div>
            <p className="text-[11px] text-slate-400">
              Monostatic radar approximation where <strong>Gt = Gr = G(θ, φ)</strong>. Angle-dependent power pattern uses an idealized Gaussian main-lobe model:
            </p>
            <div className="font-mono text-[11px] bg-slate-900 p-2.5 rounded border border-slate-800 text-cyan-300">
              G(θ) / G₀ = exp[ -4 · ln(2) · (θ / HPBW)² ]
            </div>
            <p className="text-[11px] text-slate-400">
              At half-power angles θ = ± HPBW/2, normalized power gain is exactly 0.5 (-3 dB). Peak antenna gain satisfies directivity scaling G₀ ∝ 1 / (HPBW_H · HPBW_V).
            </p>
          </div>

          {/* Blind Zone Definition */}
          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1.5">
            <h3 className="font-bold text-slate-100 text-sm">
              Blind-Zone Grid Protocol Definition
            </h3>
            <p className="text-[11px] text-slate-400">
              The forward sensing zone is sampled on a deterministic 2 m uniform ground-plane grid ([2 m, 100 m] forward, ±20 m lateral).
              A sample point is classified as <strong>covered</strong> if and only if:
            </p>
            <ol className="list-decimal pl-5 text-[11px] text-slate-300 space-y-0.5">
              <li>It lies strictly within the configured angular FOV (± HPBW / 2), AND</li>
              <li>Its calculated received echo power Pr meets or exceeds the receiver sensitivity threshold for the reference target (1.0 m² RCS).</li>
            </ol>
            <p className="text-[11px] text-slate-400">
              <strong>Blind-Zone % = (Failed Samples / Total Evaluated Samples) × 100%</strong>. This metric is scenario-specific and always reported alongside test bounds, grid spacing, reference RCS, and receiver threshold.
            </p>
          </div>

          {/* Mandatory v1 Engineering Limitations */}
          <div className="bg-rose-950/20 p-3.5 rounded-lg border border-rose-500/40 space-y-2">
            <h3 className="font-bold text-rose-300 text-sm flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              Mandatory v1 Engineering Scope & Limitations
            </h3>
            <p className="text-[11px] text-rose-200/90 font-medium">
              This application is an academic, idealized engineering simulation designed to illustrate RF directivity trade-offs. It is NOT a railway-certified safety system and explicitly omits:
            </p>
            <ul className="list-disc pl-5 text-[11px] text-rose-300/80 space-y-1">
              <li>Full-wave 3D electromagnetic Maxwell solvers and physical microstrip array geometry.</li>
              <li>Multipath reflections and phase interference from steel rails, ballast, bridges, catenary masts, or train cars.</li>
              <li>Atmospheric/weather attenuation (monsoon rain, heavy snow, fog), ground clutter maps, and CFAR false-alarm algorithms.</li>
              <li>Doppler velocity estimation, FMCW chirp waveforms, and range-Doppler map processing.</li>
              <li>Interlocking, European Train Control System (ETCS) / Indian TCAS (Kavach) signaling hardware integration.</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded font-medium text-xs transition-colors"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
};
