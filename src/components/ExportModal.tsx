import React, { useState } from 'react';
import {
  X,
  FileDown,
  Upload,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle,
  Copy,
} from 'lucide-react';
import {
  RadarConfig,
  TargetDefinition,
  TargetEvaluation,
  BlindZoneMetrics,
  SweepPoint,
  TestGridConfig,
  ScenarioSnapshot,
} from '../engine';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  radar: RadarConfig;
  targets: TargetDefinition[];
  targetEvaluations: TargetEvaluation[];
  blindZoneMetrics: BlindZoneMetrics;
  sweepResults: SweepPoint[];
  gridConfig: TestGridConfig;
  trainSpeedMps: number;
  trainZ: number;
  displayRangeM: number;
  baselineRadar: RadarConfig | null;
  onImportScenario: (scenario: ScenarioSnapshot) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  radar,
  targets,
  targetEvaluations,
  blindZoneMetrics,
  sweepResults,
  gridConfig,
  trainSpeedMps,
  trainZ,
  displayRangeM,
  baselineRadar,
  onImportScenario,
}) => {
  const [importJsonText, setImportJsonText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const timestamp = new Date().toISOString();
  const version = '1.0.0';

  // 1. Export Per-Target Evaluation CSV
  const handleExportTargetsCsv = () => {
    const headers = [
      'ModelVersion',
      'Timestamp',
      'ConfiguredHPBW_deg',
      'TargetID',
      'TargetName',
      'Kind',
      'Range_m',
      'Azimuth_deg',
      'Elevation_deg',
      'RCS_m2',
      'RCS_dBsm',
      'AntennaGain_dBi',
      'ReceivedPower_dBm',
      'SensitivityThreshold_dBm',
      'SNR_Margin_dB',
      'InFOV',
      'PowerSufficient',
      'DetectionState',
    ];

    const rows = targetEvaluations.map((e) => [
      version,
      timestamp,
      radar.horizontalHpbwDeg,
      e.id,
      `"${e.name}"`,
      e.kind,
      e.rangeM.toFixed(2),
      e.azimuthDeg.toFixed(2),
      e.elevationDeg.toFixed(2),
      e.rcsM2.toFixed(3),
      e.rcsDbsm.toFixed(2),
      e.antennaGainDbi.toFixed(2),
      e.receivedPowerDbm.toFixed(2),
      e.sensitivityThresholdDbm,
      e.snrMarginDb.toFixed(2),
      e.inFov,
      e.powerSufficient,
      e.state,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `railway_radar_targets_hpbw${radar.horizontalHpbwDeg}deg_${timestamp.split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 2. Export Beamwidth Sweep Summary CSV
  const handleExportSweepCsv = () => {
    const headers = [
      'ModelVersion',
      'Timestamp',
      'Frequency_GHz',
      'Pt_dBm',
      'Sensitivity_dBm',
      'Losses_dB',
      'ReferenceRCS_m2',
      'TestedHPBW_deg',
      'PeakGain_dBi',
      'BoresightDetectionRange_m',
      'BlindZoneAreaPercent',
      'DetectedTargets',
      'TotalTargets',
    ];

    const rows = sweepResults.map((s) => [
      version,
      timestamp,
      radar.frequencyGHz,
      radar.transmitPowerDbm,
      radar.receiverSensitivityDbm,
      radar.aggregateLossesDb,
      gridConfig.referenceRcsM2,
      s.hpbwDeg,
      s.peakGainDbi,
      s.boresightDetectionRangeM,
      s.blindZonePercent,
      s.detectedCount,
      s.totalTargetCount,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `railway_radar_sweep_summary_${timestamp.split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 3. Export Scenario JSON
  const handleExportJson = () => {
    const scenario: ScenarioSnapshot = {
      version,
      timestamp,
      radar,
      targets,
      testGrid: gridConfig,
      trainSpeedMps,
      trainPositionM: trainZ,
      displayRangeM,
      baseline: baselineRadar
        ? {
            radar: baselineRadar,
            metrics: blindZoneMetrics,
            targets: targetEvaluations,
          }
        : undefined,
    };

    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(scenario, null, 2));
    const link = document.createElement('a');
    link.setAttribute('href', dataStr);
    link.setAttribute(
      'download',
      `railway_radar_scenario_${timestamp.split('T')[0]}.json`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 4. Handle JSON Scenario Import
  const handleImportJson = () => {
    try {
      setImportError(null);
      const parsed: ScenarioSnapshot = JSON.parse(importJsonText);
      if (!parsed.radar || !parsed.targets) {
        throw new Error('Invalid format: missing radar or targets configuration.');
      }
      onImportScenario(parsed);
      onClose();
    } catch (err: any) {
      setImportError(err.message || 'Failed to parse scenario JSON.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-2xl w-full p-5 shadow-2xl text-slate-200 text-xs flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold text-slate-100">
              Reproducibility & Scientific Export Hub
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Export Actions Content */}
        <div className="py-4 space-y-4 overflow-y-auto custom-scrollbar flex-1">
          {/* Metadata disclosure note */}
          <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <div className="flex items-center gap-2 text-cyan-400 font-bold">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Full Metadata Attached to Every Export</span>
            </div>
            <p>
              Exports include engine version {version}, ISO timestamp, explicit units
              (m, °, GHz, dBm, dBi, m²), test corridor bounds ([{gridConfig.minRangeM}m, {gridConfig.maxRangeM}m] × ±{gridConfig.lateralWidthM / 2}m),
              and receiver sensitivity ({radar.receiverSensitivityDbm} dBm).
            </p>
          </div>

          {/* Export buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-slate-200 mb-1 flex items-center gap-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                  Target Telemetry CSV
                </h4>
                <p className="text-[10px] text-slate-400">
                  Per-target RF echo power, SNR margin, gain, and detection classification.
                </p>
              </div>
              <button
                onClick={handleExportTargetsCsv}
                className="mt-3 w-full py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white font-medium rounded transition-colors text-xs flex items-center justify-center gap-1"
              >
                <FileDown className="w-3.5 h-3.5" /> Download CSV
              </button>
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-slate-200 mb-1 flex items-center gap-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-cyan-400" />
                  Sweep Summary CSV
                </h4>
                <p className="text-[10px] text-slate-400">
                  HPBW sweep rows: peak gain, detection range, blind-zone % and detected count.
                </p>
              </div>
              <button
                onClick={handleExportSweepCsv}
                disabled={sweepResults.length === 0}
                className="mt-3 w-full py-1.5 bg-cyan-700 hover:bg-cyan-600 text-white font-medium rounded transition-colors text-xs flex items-center justify-center gap-1 disabled:opacity-40"
              >
                <FileDown className="w-3.5 h-3.5" /> Download CSV
              </button>
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-slate-200 mb-1 flex items-center gap-1.5">
                  <FileDown className="w-4 h-4 text-sky-400" />
                  Scenario JSON
                </h4>
                <p className="text-[10px] text-slate-400">
                  Full reproducible configuration: RF params, targets, baseline & test grid.
                </p>
              </div>
              <button
                onClick={handleExportJson}
                className="mt-3 w-full py-1.5 bg-sky-700 hover:bg-sky-600 text-white font-medium rounded transition-colors text-xs flex items-center justify-center gap-1"
              >
                <FileDown className="w-3.5 h-3.5" /> Save Scenario JSON
              </button>
            </div>
          </div>

          {/* Import Scenario Section */}
          <div className="pt-3 border-t border-slate-800">
            <h4 className="font-bold text-slate-200 mb-2 flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-cyan-400" />
              Import Scenario JSON (Reproduce a Run)
            </h4>
            <textarea
              rows={4}
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              placeholder="Paste previously exported scenario JSON here to reload exact conditions..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 font-mono text-[11px] text-slate-200 focus:outline-none focus:border-cyan-500"
            />
            {importError && (
              <p className="text-rose-400 text-[11px] mt-1 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                {importError}
              </p>
            )}
            <div className="flex justify-end mt-2">
              <button
                onClick={handleImportJson}
                disabled={!importJsonText.trim()}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded font-medium flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5 text-cyan-400" />
                Load Scenario
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
