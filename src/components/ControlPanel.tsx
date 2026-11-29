import React from 'react';
import {
  Sliders,
  Play,
  Pause,
  RotateCcw,
  Radio,
  Eye,
  Crosshair,
  Plus,
  Trash2,
  Bookmark,
} from 'lucide-react';
import {
  RadarConfig,
  TargetDefinition,
  TargetEvaluation,
  TargetKind,
} from '../engine';
import { useTheme } from '../theme/ThemeContext';

interface ControlPanelProps {
  radar: RadarConfig;
  onChangeRadar: (newRadar: RadarConfig) => void;
  displayRangeM: number;
  onChangeDisplayRange: (range: number) => void;
  // Train playback
  isPlaying: boolean;
  onTogglePlay: () => void;
  onResetTrain: () => void;
  trainSpeedMps: number;
  onChangeSpeed: (spd: number) => void;
  autoSpawnTargets?: boolean;
  onToggleAutoSpawn?: (val: boolean) => void;
  // Visual toggles
  showRadiationPattern: boolean;
  onToggleRadiation: (val: boolean) => void;
  showBlindZones: boolean;
  onToggleBlindZones: (val: boolean) => void;
  showCenterline: boolean;
  onToggleCenterline: (val: boolean) => void;
  showBoundaries: boolean;
  onToggleBoundaries: (val: boolean) => void;
  showAntennaAxes: boolean;
  onToggleAntennaAxes: (val: boolean) => void;
  // Targets
  targets: TargetDefinition[];
  targetEvaluations: TargetEvaluation[];
  selectedTargetId: string | null;
  onSelectTarget: (id: string | null) => void;
  onUpdateTarget: (target: TargetDefinition) => void;
  onAddTarget: () => void;
  onDeleteTarget: (id: string) => void;
  onResetTargets: () => void;
  // Baseline
  baselineRadar: RadarConfig | null;
  onSaveBaseline: () => void;
  onClearBaseline: () => void;
  onResetScenario: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  radar,
  onChangeRadar,
  displayRangeM,
  onChangeDisplayRange,
  isPlaying,
  onTogglePlay,
  onResetTrain,
  trainSpeedMps,
  onChangeSpeed,
  autoSpawnTargets = true,
  onToggleAutoSpawn,
  showRadiationPattern,
  onToggleRadiation,
  showBlindZones,
  onToggleBlindZones,
  showCenterline,
  onToggleCenterline,
  showBoundaries,
  onToggleBoundaries,
  showAntennaAxes,
  onToggleAntennaAxes,
  targets,
  targetEvaluations,
  selectedTargetId,
  onSelectTarget,
  onUpdateTarget,
  onAddTarget,
  onDeleteTarget,
  onResetTargets,
  baselineRadar,
  onSaveBaseline,
  onClearBaseline,
  onResetScenario,
}) => {
  const { theme } = useTheme();
  const selectedTarget = targets.find((t) => t.id === selectedTargetId);
  const selectedEval = targetEvaluations.find((t) => t.id === selectedTargetId);

  return (
    <div
      className="flex flex-col h-full border-l text-xs overflow-y-auto custom-scrollbar select-none transition-colors"
      style={{
        backgroundColor: 'var(--bg-panel)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Panel Header */}
      <div
        className="p-3 border-b flex items-center justify-between transition-colors"
        style={{
          backgroundColor: 'var(--bg-panel-header)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4" style={{ color: theme.accent }} />
          <h2 className="font-semibold tracking-wide text-[11px] uppercase">
            Simulation Controls
          </h2>
        </div>
        <button
          onClick={onResetScenario}
          title="Reset to documented default conditions"
          className="px-2 py-0.5 rounded border flex items-center gap-1 transition-colors text-[11px]"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          <RotateCcw className="w-3 h-3" style={{ color: theme.accent }} />
          Reset
        </button>
      </div>

      <div className="p-3 space-y-3.5">
        {/* 1. HORIZONTAL BEAMWIDTH SECTION (PRIMARY CONTROL) */}
        <div
          className="p-3 rounded-sm border shadow-sm transition-colors"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: theme.accentBorder,
          }}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span
              className="font-bold uppercase tracking-wider text-[11px] flex items-center gap-1.5"
              style={{ color: theme.accentText }}
            >
              <Radio className="w-3.5 h-3.5" style={{ color: theme.accent }} />
              Horizontal Beamwidth (HPBW)
            </span>
            <span
              className="font-mono font-bold text-sm"
              style={{ color: theme.accent }}
            >
              {radar.horizontalHpbwDeg}°
            </span>
          </div>

          <input
            type="range"
            min={30}
            max={150}
            step={1}
            value={radar.horizontalHpbwDeg}
            onChange={(e) =>
              onChangeRadar({
                ...radar,
                horizontalHpbwDeg: Number(e.target.value),
                angularFovHorizDeg: Number(e.target.value),
              })
            }
            className="w-full cursor-pointer h-1.5 rounded-sm"
            style={{ accentColor: theme.accent }}
          />

          <div
            className="flex justify-between text-[10px] mt-1 font-mono"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>30° (Narrow)</span>
            <span>90° (Default)</span>
            <span>150° (Wide)</span>
          </div>

          {/* Baseline Comparison Snapshot Controls */}
          <div
            className="mt-2.5 pt-2 border-t flex items-center justify-between"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              Baseline (Narrow-Beam):
            </span>
            {baselineRadar ? (
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-medium text-amber-400">
                  {baselineRadar.horizontalHpbwDeg}°
                </span>
                <button
                  onClick={onClearBaseline}
                  className="text-[10px] text-rose-400 hover:underline"
                >
                  Clear
                </button>
              </div>
            ) : (
              <button
                onClick={onSaveBaseline}
                className="px-2 py-0.5 rounded border text-[10px] flex items-center gap-1 transition-colors"
                style={{
                  backgroundColor: 'rgba(245, 158, 11, 0.15)',
                  borderColor: 'rgba(245, 158, 11, 0.4)',
                  color: '#FBBF24',
                }}
              >
                <Bookmark className="w-3 h-3" />
                Snapshot Baseline
              </button>
            )}
          </div>
        </div>

        {/* 2. RF & RADAR PARAMETERS */}
        <div
          className="space-y-2.5 p-3 rounded-sm border transition-colors"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <h3
            className="font-semibold uppercase tracking-wider text-[11px] flex items-center gap-1.5"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Sliders className="w-3 h-3" style={{ color: theme.accent }} />
            RF Parameters
          </h3>

          {/* Transmit Power */}
          <div className="flex items-center justify-between">
            <span style={{ color: 'var(--text-secondary)' }}>Transmit Power (Pt):</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={0}
                max={40}
                step={1}
                value={radar.transmitPowerDbm}
                onChange={(e) =>
                  onChangeRadar({ ...radar, transmitPowerDbm: Number(e.target.value) })
                }
                className="w-16 border rounded px-1.5 py-0.5 text-right font-mono"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                dBm
              </span>
            </div>
          </div>

          {/* Radar Frequency */}
          <div className="flex items-center justify-between">
            <span style={{ color: 'var(--text-secondary)' }}>Frequency (f):</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={24}
                max={81}
                step={1}
                value={radar.frequencyGHz}
                onChange={(e) =>
                  onChangeRadar({ ...radar, frequencyGHz: Number(e.target.value) })
                }
                className="w-16 border rounded px-1.5 py-0.5 text-right font-mono"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                GHz
              </span>
            </div>
          </div>

          {/* Receiver Sensitivity */}
          <div className="flex items-center justify-between">
            <span style={{ color: 'var(--text-secondary)' }}>Sensitivity Threshold:</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={-130}
                max={-60}
                step={1}
                value={radar.receiverSensitivityDbm}
                onChange={(e) =>
                  onChangeRadar({
                    ...radar,
                    receiverSensitivityDbm: Number(e.target.value),
                  })
                }
                className="w-16 border rounded px-1.5 py-0.5 text-right font-mono"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                dBm
              </span>
            </div>
          </div>

          {/* Vertical HPBW */}
          <div className="flex items-center justify-between">
            <span style={{ color: 'var(--text-secondary)' }}>Vertical HPBW:</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={10}
                max={30}
                step={1}
                value={radar.verticalHpbwDeg}
                onChange={(e) =>
                  onChangeRadar({ ...radar, verticalHpbwDeg: Number(e.target.value) })
                }
                className="w-16 border rounded px-1.5 py-0.5 text-right font-mono"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                deg
              </span>
            </div>
          </div>

          {/* Aggregate Losses */}
          <div className="flex items-center justify-between">
            <span style={{ color: 'var(--text-secondary)' }}>System Losses (L):</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={0}
                max={15}
                step={0.5}
                value={radar.aggregateLossesDb}
                onChange={(e) =>
                  onChangeRadar({ ...radar, aggregateLossesDb: Number(e.target.value) })
                }
                className="w-16 border rounded px-1.5 py-0.5 text-right font-mono"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                dB
              </span>
            </div>
          </div>

          {/* Display Range (Scene Viewport only) */}
          <div
            className="pt-2 border-t"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between mb-1">
              <span style={{ color: 'var(--text-secondary)' }}>
                Display Range (Viewport only):
              </span>
              <span className="font-mono font-semibold" style={{ color: theme.accent }}>
                {displayRangeM} m
              </span>
            </div>
            <input
              type="range"
              min={50}
              max={300}
              step={10}
              value={displayRangeM}
              onChange={(e) => onChangeDisplayRange(Number(e.target.value))}
              className="w-full cursor-pointer h-1.5 rounded-sm"
              style={{ accentColor: theme.accent }}
            />
          </div>
        </div>

        {/* 3. TRAIN MOTION PLAYBACK */}
        <div
          className="p-3 rounded-sm border transition-colors"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <h3
              className="font-semibold uppercase tracking-wider text-[11px] flex items-center gap-1.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Play className="w-3 h-3" style={{ color: theme.accent }} />
              Train Kinematics
            </h3>
            <div className="flex items-center gap-1">
              <button
                onClick={onTogglePlay}
                className={`p-1 px-2.5 rounded font-medium flex items-center gap-1 transition-colors ${
                  isPlaying
                    ? 'bg-amber-600 hover:bg-amber-500 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3 h-3" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3" /> Play
                  </>
                )}
              </button>
              <button
                onClick={onResetTrain}
                title="Reset train position to z=0"
                className="p-1 px-2 rounded border transition-colors"
                style={{
                  backgroundColor: 'var(--bg-card-subtle)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div
            className="flex items-center justify-between text-[11px]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span>Speed:</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={0}
                max={50}
                step={1}
                value={trainSpeedMps}
                onChange={(e) => onChangeSpeed(Number(e.target.value))}
                className="w-16 border rounded px-1.5 py-0.5 text-right font-mono"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                m/s ({(trainSpeedMps * 3.6).toFixed(0)} km/h)
              </span>
            </div>
          </div>

          {/* Procedural obstacle generation toggle */}
          <div
            className="pt-2 mt-2 border-t flex items-center justify-between text-[11px]"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <label
              className="flex items-center gap-1.5 cursor-pointer select-none"
              style={{ color: 'var(--text-secondary)' }}
            >
              <input
                type="checkbox"
                checked={autoSpawnTargets}
                onChange={(e) => onToggleAutoSpawn?.(e.target.checked)}
                className="rounded"
                style={{ accentColor: theme.accent }}
              />
              <span>Generate random targets as train moves</span>
            </label>
          </div>
        </div>

        {/* 4. VISUAL TOGGLES */}
        <div
          className="p-3 rounded-sm border transition-colors"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <h3
            className="font-semibold uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1.5"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Eye className="w-3 h-3" style={{ color: theme.accent }} />
            Visual Overlays
          </h3>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showRadiationPattern}
                onChange={(e) => onToggleRadiation(e.target.checked)}
                className="rounded"
                style={{ accentColor: theme.accent }}
              />
              Radiation Beam
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showBlindZones}
                onChange={(e) => onToggleBlindZones(e.target.checked)}
                className="rounded"
                style={{ accentColor: theme.accent }}
              />
              Blind-Zone Grid
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showCenterline}
                onChange={(e) => onToggleCenterline(e.target.checked)}
                className="rounded"
                style={{ accentColor: theme.accent }}
              />
              Boresight Line
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showBoundaries}
                onChange={(e) => onToggleBoundaries(e.target.checked)}
                className="rounded"
                style={{ accentColor: theme.accent }}
              />
              Beam Boundaries
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer col-span-2">
              <input
                type="checkbox"
                checked={showAntennaAxes}
                onChange={(e) => onToggleAntennaAxes(e.target.checked)}
                className="rounded"
                style={{ accentColor: theme.accent }}
              />
              Antenna Coordinate Axes
            </label>
          </div>
        </div>

        {/* 5. TARGET MANAGER & SELECTION INSPECTOR */}
        <div
          className="p-3 rounded-sm border transition-colors"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <h3
              className="font-semibold uppercase tracking-wider text-[11px] flex items-center gap-1.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Crosshair className="w-3 h-3" style={{ color: theme.accent }} />
              Targets ({targets.length})
            </h3>
            <div className="flex items-center gap-1">
              <button
                onClick={onAddTarget}
                className="px-2 py-0.5 rounded text-white flex items-center gap-1 text-[11px] font-medium"
                style={{ backgroundColor: theme.borderHighlight }}
              >
                <Plus className="w-3 h-3" /> Add
              </button>
              <button
                onClick={onResetTargets}
                className="px-1.5 py-0.5 rounded border text-[10px]"
                style={{
                  backgroundColor: 'var(--bg-card-subtle)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                Reset
              </button>
            </div>
          </div>

          {/* Target List Tabs */}
          <div className="flex gap-1 overflow-x-auto pb-1 mb-2">
            {targets.map((t) => {
              const evalRes = targetEvaluations.find((e) => e.id === t.id);
              let badgeStyle = {
                backgroundColor: 'var(--bg-card-subtle)',
                color: 'var(--text-secondary)',
                borderColor: 'var(--border-subtle)',
              };
              if (evalRes?.state === 'detected') {
                badgeStyle = {
                  backgroundColor: 'rgba(16, 185, 129, 0.18)',
                  color: '#34D399',
                  borderColor: 'rgba(16, 185, 129, 0.5)',
                };
              } else if (evalRes?.state === 'below_threshold') {
                badgeStyle = {
                  backgroundColor: 'rgba(245, 158, 11, 0.18)',
                  color: '#FBBF24',
                  borderColor: 'rgba(245, 158, 11, 0.5)',
                };
              } else if (evalRes?.state === 'outside_fov') {
                badgeStyle = {
                  backgroundColor: 'rgba(239, 68, 68, 0.18)',
                  color: '#F87171',
                  borderColor: 'rgba(239, 68, 68, 0.5)',
                };
              }

              return (
                <button
                  key={t.id}
                  onClick={() => onSelectTarget(t.id)}
                  className={`px-2 py-1 rounded text-[11px] font-mono border whitespace-nowrap transition-colors ${
                    selectedTargetId === t.id ? 'ring-2 font-bold' : ''
                  }`}
                  style={{
                    ...badgeStyle,
                    ...(selectedTargetId === t.id
                      ? { borderColor: theme.accent, boxShadow: `0 0 8px ${theme.accentBg}` }
                      : {}),
                  }}
                >
                  {t.name}
                </button>
              );
            })}
          </div>

          {/* Selected Target Readout & Editor */}
          {selectedTarget && selectedEval ? (
            <div
              className="p-2.5 rounded border space-y-2 transition-colors"
              style={{
                backgroundColor: 'var(--bg-card-subtle)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div
                className="flex items-center justify-between pb-1.5 border-b"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span className="font-bold">{selectedTarget.name}</span>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      selectedEval.state === 'detected'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : selectedEval.state === 'below_threshold'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {selectedEval.stateLabel}
                  </span>
                  <button
                    onClick={() => onDeleteTarget(selectedTarget.id)}
                    className="p-1 text-slate-400 hover:text-rose-400 rounded"
                    title="Delete target"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Editable Fields */}
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="block mb-0.5" style={{ color: 'var(--text-muted)' }}>
                    Range (m):
                  </span>
                  <input
                    type="number"
                    min={2}
                    max={300}
                    step={1}
                    value={selectedTarget.rangeM}
                    onChange={(e) =>
                      onUpdateTarget({
                        ...selectedTarget,
                        rangeM: Number(e.target.value),
                      })
                    }
                    className="w-full border rounded px-1.5 py-0.5 font-mono"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
                <div>
                  <span className="block mb-0.5" style={{ color: 'var(--text-muted)' }}>
                    Azimuth (°):
                  </span>
                  <input
                    type="number"
                    min={-90}
                    max={90}
                    step={1}
                    value={selectedTarget.azimuthDeg}
                    onChange={(e) =>
                      onUpdateTarget({
                        ...selectedTarget,
                        azimuthDeg: Number(e.target.value),
                      })
                    }
                    className="w-full border rounded px-1.5 py-0.5 font-mono"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
                <div>
                  <span className="block mb-0.5" style={{ color: 'var(--text-muted)' }}>
                    RCS (m²):
                  </span>
                  <input
                    type="number"
                    min={0.001}
                    max={100}
                    step={0.1}
                    value={selectedTarget.rcsM2}
                    onChange={(e) =>
                      onUpdateTarget({
                        ...selectedTarget,
                        rcsM2: Number(e.target.value),
                      })
                    }
                    className="w-full border rounded px-1.5 py-0.5 font-mono"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
                <div>
                  <span className="block mb-0.5" style={{ color: 'var(--text-muted)' }}>
                    Kind:
                  </span>
                  <select
                    value={selectedTarget.kind}
                    onChange={(e) =>
                      onUpdateTarget({
                        ...selectedTarget,
                        kind: e.target.value as TargetKind,
                      })
                    }
                    className="w-full border rounded px-1 py-0.5 font-mono"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <option value="large">Large Obstacle</option>
                    <option value="small">Small Obstacle</option>
                    <option value="low_rcs">Low-RCS Target</option>
                  </select>
                </div>
              </div>

              {/* RF Inspection Readout */}
              <div
                className="pt-2 border-t text-[10px] space-y-1 font-mono"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <div className="flex justify-between">
                  <span>Antenna Gain:</span>
                  <span style={{ color: 'var(--text-primary)' }}>
                    {selectedEval.antennaGainDbi.toFixed(1)} dBi
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Received Echo (Pr):</span>
                  <span className="font-bold" style={{ color: theme.accent }}>
                    {selectedEval.receivedPowerDbm.toFixed(1)} dBm
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>SNR Margin (vs Thresh):</span>
                  <span
                    className={
                      selectedEval.snrMarginDb >= 0
                        ? 'text-emerald-400 font-bold'
                        : 'text-rose-400'
                    }
                  >
                    {selectedEval.snrMarginDb > 0 ? '+' : ''}
                    {selectedEval.snrMarginDb.toFixed(1)} dB
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <p
              className="text-center py-2 text-[11px] italic"
              style={{ color: 'var(--text-muted)' }}
            >
              Click any target in 3D scene or list above to inspect RF telemetry.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
