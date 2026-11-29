import React from 'react';
import {
  Radio,
  Eye,
  ShieldAlert,
  Target,
  Zap,
  Info,
} from 'lucide-react';
import { BlindZoneMetrics, TargetEvaluation } from '../engine';
import { useTheme } from '../theme/ThemeContext';

interface MetricsCardsProps {
  hpbwDeg: number;
  angularFovDeg: number;
  peakGainDbi: number;
  boresightDetectionRangeM: number;
  blindZoneMetrics: BlindZoneMetrics;
  targetEvaluations: TargetEvaluation[];
  baselineMetrics: BlindZoneMetrics | null;
  baselinePeakGainDbi: number | null;
}

export const MetricsCards: React.FC<MetricsCardsProps> = ({
  hpbwDeg,
  angularFovDeg,
  peakGainDbi,
  boresightDetectionRangeM,
  blindZoneMetrics,
  targetEvaluations,
  baselineMetrics,
  baselinePeakGainDbi,
}) => {
  const { theme } = useTheme();
  const detectedCount = targetEvaluations.filter((t) => t.state === 'detected').length;
  const belowCount = targetEvaluations.filter((t) => t.state === 'below_threshold').length;
  const outsideCount = targetEvaluations.filter((t) => t.state === 'outside_fov').length;

  const blindDelta =
    baselineMetrics !== null
      ? blindZoneMetrics.blindZonePercent - baselineMetrics.blindZonePercent
      : null;

  const gainDelta =
    baselinePeakGainDbi !== null ? peakGainDbi - baselinePeakGainDbi : null;

  return (
    <div
      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-px border-t text-xs transition-colors"
      style={{
        backgroundColor: 'var(--border-subtle)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* 1. Horizontal HPBW & FOV */}
      <div
        className="px-3 py-2 flex flex-col justify-between transition-colors"
        style={{ backgroundColor: 'var(--bg-panel)' }}
      >
        <div className="flex items-center justify-between">
          <span
            className="text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1.5"
            style={{ color: 'var(--text-muted)' }}
          >
            <Radio className="w-3 h-3" style={{ color: theme.accent }} />
            Beamwidth
          </span>
          <span className="text-[9px] font-mono uppercase" style={{ color: theme.accentText }}>
            HPBW
          </span>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <div className="text-base font-bold font-mono" style={{ color: theme.accent }}>
            {hpbwDeg}°
          </div>
          <div className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
            ±{(angularFovDeg / 2).toFixed(1)}°
          </div>
        </div>
      </div>

      {/* 2. Peak Antenna Gain */}
      <div
        className="px-3 py-2 flex flex-col justify-between transition-colors"
        style={{ backgroundColor: 'var(--bg-panel)' }}
      >
        <div className="flex items-center justify-between">
          <span
            className="text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1.5"
            style={{ color: 'var(--text-muted)' }}
          >
            <Zap className="w-3 h-3 text-amber-400" />
            Peak Gain
          </span>
          <span className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>
            G₀
          </span>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <div className="text-base font-bold font-mono" style={{ color: 'var(--text-primary)' }}>
            {peakGainDbi.toFixed(1)}
            <span className="text-[10px] font-normal ml-0.5" style={{ color: 'var(--text-muted)' }}>
              dBi
            </span>
          </div>
          <div className="text-[10px] font-mono">
            {gainDelta !== null ? (
              <span className={gainDelta <= 0 ? 'text-amber-400 font-semibold' : 'text-emerald-400'}>
                {gainDelta > 0 ? '+' : ''}
                {gainDelta.toFixed(1)} dB
              </span>
            ) : (
              <span style={{ color: 'var(--text-muted)' }}>Boresight</span>
            )}
          </div>
        </div>
      </div>

      {/* 3. Boresight Detection Range */}
      <div
        className="px-3 py-2 flex flex-col justify-between transition-colors"
        style={{ backgroundColor: 'var(--bg-panel)' }}
      >
        <div className="flex items-center justify-between">
          <span
            className="text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1.5"
            style={{ color: 'var(--text-muted)' }}
          >
            <Eye className="w-3 h-3" style={{ color: theme.accent }} />
            Max Range
          </span>
          <span className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>
            θ=0°
          </span>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <div className="text-base font-bold font-mono" style={{ color: theme.accentText }}>
            {boresightDetectionRangeM.toFixed(1)}
            <span className="text-[10px] font-normal ml-0.5" style={{ color: 'var(--text-muted)' }}>
              m
            </span>
          </div>
          <div className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
            {blindZoneMetrics.referenceRcsM2} m²
          </div>
        </div>
      </div>

      {/* 4. Blind-Zone Percentage */}
      <div
        className="px-3 py-2 flex flex-col justify-between transition-colors border-l-2 border-l-rose-500/60"
        style={{ backgroundColor: 'var(--bg-panel)' }}
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1.5 text-rose-400">
            <ShieldAlert className="w-3 h-3" />
            Blind Zone
          </span>
          <span className="text-[9px] font-mono text-rose-400/80">AREA</span>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <div className="text-base font-bold font-mono text-rose-400">
            {blindZoneMetrics.blindZonePercent}%
          </div>
          <div className="text-[10px] font-mono">
            {blindDelta !== null ? (
              <span className={blindDelta < 0 ? 'text-emerald-400 font-semibold' : 'text-rose-400'}>
                {blindDelta < 0 ? '' : '+'}
                {blindDelta.toFixed(1)}%
              </span>
            ) : (
              <span style={{ color: 'var(--text-muted)' }}>
                {blindZoneMetrics.failedSamples}/{blindZoneMetrics.totalEvaluatedSamples}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 5. Detected Target Tally */}
      <div
        className="px-3 py-2 flex flex-col justify-between transition-colors border-l-2 border-l-emerald-500/60"
        style={{ backgroundColor: 'var(--bg-panel)' }}
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1.5 text-emerald-400">
            <Target className="w-3 h-3" />
            Detected
          </span>
          <span className="text-[9px] font-mono text-emerald-400 font-semibold">
            {detectedCount}/{targetEvaluations.length}
          </span>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <div className="text-base font-bold font-mono text-emerald-400">
            {((detectedCount / Math.max(targetEvaluations.length, 1)) * 100).toFixed(0)}%
          </div>
          <div className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
            Above thresh
          </div>
        </div>
      </div>

      {/* 6. Undetected Breakdown */}
      <div
        className="px-3 py-2 flex flex-col justify-between transition-colors"
        style={{ backgroundColor: 'var(--bg-panel)' }}
      >
        <div className="flex items-center justify-between">
          <span
            className="text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1.5"
            style={{ color: 'var(--text-muted)' }}
          >
            <Info className="w-3 h-3 text-amber-400" />
            Missed
          </span>
          <span className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>
            {belowCount + outsideCount} total
          </span>
        </div>
        <div className="mt-1 flex items-center justify-between gap-2 text-[10px] font-mono">
          <span className="text-amber-400">
            Low: <strong className="font-bold">{belowCount}</strong>
          </span>
          <span className="text-rose-400">
            FOV: <strong className="font-bold">{outsideCount}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
