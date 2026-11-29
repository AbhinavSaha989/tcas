import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Download,
  Maximize2,
  LineChart as ChartIcon,
  Compass,
  Activity,
  Layers,
  Info,
} from 'lucide-react';
import {
  RadarConfig,
  SweepPoint,
  calculateGaussianPatternFactor,
  calculateGainDbi,
  calculateMaxDetectionRange,
  calculateReceivedPower,
  calculatePeakGainDbi,
  TestGridConfig,
} from '../engine';
import { useTheme } from '../theme/ThemeContext';

interface ScientificChartsProps {
  radar: RadarConfig;
  baselineRadar: RadarConfig | null;
  sweepResults: SweepPoint[];
  gridConfig: TestGridConfig;
  onRunSweep: () => void;
  isSweeping: boolean;
}

type ChartTab =
  | 'polar'
  | 'gain_vs_angle'
  | 'range_vs_angle'
  | 'power_vs_range'
  | 'blind_zone_sweep';

export const ScientificCharts: React.FC<ScientificChartsProps> = ({
  radar,
  baselineRadar,
  sweepResults,
  gridConfig,
  onRunSweep,
  isSweeping,
}) => {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<ChartTab>('polar');
  const [lightModeExport, setLightModeExport] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // High-DPI Draw Routine
  const drawChart = useCallback(
    (canvas: HTMLCanvasElement, exportMode = false) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = exportMode ? 2 : window.devicePixelRatio || 1;
      const width = exportMode ? 900 : canvas.clientWidth;
      const height = exportMode ? 520 : canvas.clientHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);

      // Colors based on theme
      const isLight = exportMode && lightModeExport;
      const bg = isLight ? '#FFFFFF' : theme.chartBg;
      const textPrimary = isLight ? '#0F172A' : theme.textPrimary;
      const textMuted = isLight ? '#475569' : theme.textMuted;
      const gridColor = isLight ? '#E2E8F0' : theme.chartGrid;
      const axisColor = isLight ? '#94A3B8' : theme.chartAxis;
      const liveColor = theme.chartLive;
      const baselineColor = theme.chartBaseline;
      const threshColor = '#EF4444'; // Red

      // Clear Canvas
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Chart Title & Footer Metadata
      ctx.fillStyle = textPrimary;
      ctx.font = 'bold 13px Inter, sans-serif';

      let title = '';
      if (activeTab === 'polar') title = 'Normalized Polar Radiation Pattern (G(θ)/G₀)';
      else if (activeTab === 'gain_vs_angle')
        title = 'Antenna Gain vs. Horizontal Angle θ (dBi)';
      else if (activeTab === 'range_vs_angle')
        title = `Maximum Detection Range vs. Azimuth θ (RCS = ${gridConfig.referenceRcsM2} m²)`;
      else if (activeTab === 'power_vs_range')
        title = 'Received Power Pr vs. Distance (1/R⁴ Roll-off)';
      else if (activeTab === 'blind_zone_sweep')
        title = 'Blind-Zone Area Percentage vs. Horizontal Beamwidth (HPBW)';

      ctx.fillText(title, 20, 24);

      // Subtitle / Assumptions
      ctx.fillStyle = textMuted;
      ctx.font = '10px monospace';
      ctx.fillText(
        `f = ${radar.frequencyGHz} GHz | Pt = ${radar.transmitPowerDbm} dBm | Sensitivity = ${radar.receiverSensitivityDbm} dBm | Losses = ${radar.aggregateLossesDb} dB`,
        20,
        40
      );

      // Footer stamp
      ctx.fillText(
        `Idealized Simulation Engine v1.0 | ${new Date().toISOString().split('T')[0]} | Solid: Live (HPBW=${radar.horizontalHpbwDeg}°) | Dashed: Baseline`,
        20,
        height - 12
      );

      // ------------------------------------------------------------------
      // 1. POLAR RADIATION PATTERN
      // ------------------------------------------------------------------
      if (activeTab === 'polar') {
        const cx = width / 2;
        const cy = height / 2 + 10;
        const radius = Math.min(width, height) * 0.36;

        // Draw concentric range rings (0.25, 0.5, 0.75, 1.0)
        const rings = [0.25, 0.5, 0.75, 1.0];
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.font = '9px monospace';

        for (const ring of rings) {
          ctx.beginPath();
          ctx.arc(cx, cy, radius * ring, -Math.PI, 0);
          ctx.strokeStyle = ring === 0.5 ? '#38BDF8' : gridColor;
          ctx.lineWidth = ring === 0.5 ? 1.5 : 1;
          if (ring === 0.5) ctx.setLineDash([4, 4]);
          else ctx.setLineDash([]);
          ctx.stroke();

          // Label
          ctx.fillStyle = ring === 0.5 ? '#38BDF8' : textMuted;
          const label = ring === 0.5 ? '-3 dB (0.5)' : ring.toFixed(2);
          ctx.fillText(label, cx + 4, cy - radius * ring + 12);
        }
        ctx.setLineDash([]);

        // Radial angle spokes (-90 to +90 in 30 deg steps)
        for (let a = -90; a <= 90; a += 30) {
          const rad = ((a - 90) * Math.PI) / 180;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + radius * Math.cos(rad), cy + radius * Math.sin(rad));
          ctx.strokeStyle = axisColor;
          ctx.lineWidth = 1;
          ctx.stroke();

          // Angle label
          ctx.fillStyle = textMuted;
          ctx.textAlign = 'center';
          ctx.fillText(
            `${a}°`,
            cx + (radius + 14) * Math.cos(rad),
            cy + (radius + 14) * Math.sin(rad)
          );
        }

        // Draw Pattern Helper
        const drawPatternCurve = (hpbw: number, color: string, isDashed: boolean) => {
          ctx.beginPath();
          if (isDashed) ctx.setLineDash([5, 4]);
          else ctx.setLineDash([]);
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;

          let first = true;
          for (let theta = -90; theta <= 90; theta += 1) {
            const factor = calculateGaussianPatternFactor(theta, 0, hpbw, 20);
            const r = radius * factor;
            const rad = ((theta - 90) * Math.PI) / 180;
            const px = cx + r * Math.cos(rad);
            const py = cy + r * Math.sin(rad);

            if (first) {
              ctx.moveTo(px, py);
              first = false;
            } else {
              ctx.lineTo(px, py);
            }
          }
          ctx.stroke();
          ctx.setLineDash([]);
        };

        // Draw Baseline (if exists)
        if (baselineRadar) {
          drawPatternCurve(baselineRadar.horizontalHpbwDeg, baselineColor, true);
        }
        // Draw Live Wide-Beam
        drawPatternCurve(radar.horizontalHpbwDeg, liveColor, false);
      }

      // ------------------------------------------------------------------
      // 2. GAIN VS. ANGLE (CARTESIAN)
      // ------------------------------------------------------------------
      else if (activeTab === 'gain_vs_angle') {
        const plotX = 60;
        const plotY = 60;
        const plotW = width - 100;
        const plotH = height - 120;

        // Axes bounds: Theta from -90 to +90 deg; Gain from -15 to +25 dBi
        const minTheta = -90;
        const maxTheta = 90;
        const minGain = -10;
        const maxGain = 25;

        // Draw Grid
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 1;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.font = '10px monospace';
        ctx.fillStyle = textMuted;

        for (let g = minGain; g <= maxGain; g += 5) {
          const y = plotY + plotH - ((g - minGain) / (maxGain - minGain)) * plotH;
          ctx.beginPath();
          ctx.moveTo(plotX, y);
          ctx.lineTo(plotX + plotW, y);
          ctx.stroke();
          ctx.fillText(`${g} dBi`, plotX - 8, y);
        }

        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        for (let t = minTheta; t <= maxTheta; t += 30) {
          const x = plotX + ((t - minTheta) / (maxTheta - minTheta)) * plotW;
          ctx.beginPath();
          ctx.moveTo(x, plotY);
          ctx.lineTo(x, plotY + plotH);
          ctx.stroke();
          ctx.fillText(`${t}°`, x, plotY + plotH + 6);
        }

        // Plot curves
        const drawGainCurve = (hpbw: number, color: string, isDashed: boolean) => {
          ctx.beginPath();
          if (isDashed) ctx.setLineDash([5, 4]);
          else ctx.setLineDash([]);
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;

          let first = true;
          for (let t = minTheta; t <= maxTheta; t += 1) {
            const gain = calculateGainDbi(t, 0, hpbw, radar.verticalHpbwDeg);
            const clamped = Math.max(gain, minGain);
            const x = plotX + ((t - minTheta) / (maxTheta - minTheta)) * plotW;
            const y = plotY + plotH - ((clamped - minGain) / (maxGain - minGain)) * plotH;

            if (first) {
              ctx.moveTo(x, y);
              first = false;
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.stroke();
          ctx.setLineDash([]);

          // Draw -3 dB vertical markers at +/- HPBW/2
          const theta3 = hpbw / 2;
          const peak = calculatePeakGainDbi(hpbw, radar.verticalHpbwDeg);
          const halfPowerGain = peak - 3.0103;
          const yHalf =
            plotY + plotH - ((halfPowerGain - minGain) / (maxGain - minGain)) * plotH;

          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.setLineDash([2, 3]);

          // Marker at +theta3
          const xPos = plotX + ((theta3 - minTheta) / (maxTheta - minTheta)) * plotW;
          ctx.beginPath();
          ctx.moveTo(xPos, plotY);
          ctx.lineTo(xPos, plotY + plotH);
          ctx.stroke();

          // Marker at -theta3
          const xNeg = plotX + ((-theta3 - minTheta) / (maxTheta - minTheta)) * plotW;
          ctx.beginPath();
          ctx.moveTo(xNeg, plotY);
          ctx.lineTo(xNeg, plotY + plotH);
          ctx.stroke();

          ctx.setLineDash([]);
        };

        if (baselineRadar) {
          drawGainCurve(baselineRadar.horizontalHpbwDeg, baselineColor, true);
        }
        drawGainCurve(radar.horizontalHpbwDeg, liveColor, false);
      }

      // ------------------------------------------------------------------
      // 3. DETECTION RANGE VS. ANGLE
      // ------------------------------------------------------------------
      else if (activeTab === 'range_vs_angle') {
        const plotX = 60;
        const plotY = 60;
        const plotW = width - 100;
        const plotH = height - 120;

        const minTheta = -90;
        const maxTheta = 90;
        const maxRange = 160;

        // Grid
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 1;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.font = '10px monospace';
        ctx.fillStyle = textMuted;

        for (let r = 0; r <= maxRange; r += 25) {
          const y = plotY + plotH - (r / maxRange) * plotH;
          ctx.beginPath();
          ctx.moveTo(plotX, y);
          ctx.lineTo(plotX + plotW, y);
          ctx.stroke();
          ctx.fillText(`${r} m`, plotX - 8, y);
        }

        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        for (let t = minTheta; t <= maxTheta; t += 30) {
          const x = plotX + ((t - minTheta) / (maxTheta - minTheta)) * plotW;
          ctx.beginPath();
          ctx.moveTo(x, plotY);
          ctx.lineTo(x, plotY + plotH);
          ctx.stroke();
          ctx.fillText(`${t}°`, x, plotY + plotH + 6);
        }

        const drawRangeCurve = (radConfig: RadarConfig, color: string, isDashed: boolean) => {
          ctx.beginPath();
          if (isDashed) ctx.setLineDash([5, 4]);
          else ctx.setLineDash([]);
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;

          let first = true;
          for (let t = minTheta; t <= maxTheta; t += 1) {
            const rMax = calculateMaxDetectionRange(
              radConfig,
              t,
              0,
              gridConfig.referenceRcsM2
            );
            const clamped = Math.min(rMax, maxRange);
            const x = plotX + ((t - minTheta) / (maxTheta - minTheta)) * plotW;
            const y = plotY + plotH - (clamped / maxRange) * plotH;

            if (first) {
              ctx.moveTo(x, y);
              first = false;
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.stroke();
          ctx.setLineDash([]);
        };

        if (baselineRadar) {
          drawRangeCurve(baselineRadar, baselineColor, true);
        }
        drawRangeCurve(radar, liveColor, false);
      }

      // ------------------------------------------------------------------
      // 4. RECEIVED POWER VS. DISTANCE
      // ------------------------------------------------------------------
      else if (activeTab === 'power_vs_range') {
        const plotX = 70;
        const plotY = 60;
        const plotW = width - 110;
        const plotH = height - 120;

        const minR = 5;
        const maxR = 150;
        const minP = -140;
        const maxP = -40;

        // Grid
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 1;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.font = '10px monospace';
        ctx.fillStyle = textMuted;

        for (let p = minP; p <= maxP; p += 20) {
          const y = plotY + plotH - ((p - minP) / (maxP - minP)) * plotH;
          ctx.beginPath();
          ctx.moveTo(plotX, y);
          ctx.lineTo(plotX + plotW, y);
          ctx.stroke();
          ctx.fillText(`${p} dBm`, plotX - 8, y);
        }

        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        for (let r = minR; r <= maxR; r += 25) {
          const x = plotX + ((r - minR) / (maxR - minR)) * plotW;
          ctx.beginPath();
          ctx.moveTo(x, plotY);
          ctx.lineTo(x, plotY + plotH);
          ctx.stroke();
          ctx.fillText(`${r} m`, x, plotY + plotH + 6);
        }

        // Horizontal Threshold line for receiver sensitivity
        const yThresh =
          plotY +
          plotH -
          ((radar.receiverSensitivityDbm - minP) / (maxP - minP)) * plotH;
        ctx.beginPath();
        ctx.moveTo(plotX, yThresh);
        ctx.lineTo(plotX + plotW, yThresh);
        ctx.strokeStyle = threshColor;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = threshColor;
        ctx.textAlign = 'left';
        ctx.fillText(
          `Sensitivity Threshold (${radar.receiverSensitivityDbm} dBm)`,
          plotX + 10,
          yThresh - 8
        );

        const drawPowerCurve = (radConfig: RadarConfig, color: string, isDashed: boolean) => {
          ctx.beginPath();
          if (isDashed) ctx.setLineDash([5, 4]);
          else ctx.setLineDash([]);
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;

          let first = true;
          for (let r = minR; r <= maxR; r += 1) {
            const ret = calculateReceivedPower(
              radConfig,
              r,
              0,
              0,
              gridConfig.referenceRcsM2
            );
            const clampedP = Math.max(Math.min(ret.receivedPowerDbm, maxP), minP);
            const x = plotX + ((r - minR) / (maxR - minR)) * plotW;
            const y = plotY + plotH - ((clampedP - minP) / (maxP - minP)) * plotH;

            if (first) {
              ctx.moveTo(x, y);
              first = false;
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.stroke();
          ctx.setLineDash([]);
        };

        if (baselineRadar) {
          drawPowerCurve(baselineRadar, baselineColor, true);
        }
        drawPowerCurve(radar, liveColor, false);
      }

      // ------------------------------------------------------------------
      // 5. BLIND-ZONE PERCENTAGE VS. BEAMWIDTH (SWEEP)
      // ------------------------------------------------------------------
      else if (activeTab === 'blind_zone_sweep') {
        const plotX = 60;
        const plotY = 60;
        const plotW = width - 100;
        const plotH = height - 120;

        const minHpbw = 30;
        const maxHpbw = 150;
        const minPct = 0;
        const maxPct = 100;

        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 1;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.font = '10px monospace';
        ctx.fillStyle = textMuted;

        for (let pct = 0; pct <= 100; pct += 20) {
          const y = plotY + plotH - (pct / 100) * plotH;
          ctx.beginPath();
          ctx.moveTo(plotX, y);
          ctx.lineTo(plotX + plotW, y);
          ctx.stroke();
          ctx.fillText(`${pct}%`, plotX - 8, y);
        }

        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        for (let h = minHpbw; h <= maxHpbw; h += 20) {
          const x = plotX + ((h - minHpbw) / (maxHpbw - minHpbw)) * plotW;
          ctx.beginPath();
          ctx.moveTo(x, plotY);
          ctx.lineTo(x, plotY + plotH);
          ctx.stroke();
          ctx.fillText(`${h}°`, x, plotY + plotH + 6);
        }

        if (sweepResults.length > 0) {
          // Plot Sweep line
          ctx.beginPath();
          ctx.strokeStyle = liveColor;
          ctx.lineWidth = 2.5;

          sweepResults.forEach((pt, idx) => {
            const x =
              plotX + ((pt.hpbwDeg - minHpbw) / (maxHpbw - minHpbw)) * plotW;
            const y = plotY + plotH - (pt.blindZonePercent / 100) * plotH;
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();

          // Plot points
          sweepResults.forEach((pt) => {
            const x =
              plotX + ((pt.hpbwDeg - minHpbw) / (maxHpbw - minHpbw)) * plotW;
            const y = plotY + plotH - (pt.blindZonePercent / 100) * plotH;
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#06B6D4';
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          });
        } else {
          ctx.fillStyle = textMuted;
          ctx.textAlign = 'center';
          ctx.fillText('Click "Run Beamwidth Sweep" below to evaluate points', width / 2, height / 2);
        }
      }
    },
    [activeTab, radar, baselineRadar, sweepResults, gridConfig, lightModeExport]
  );

  useEffect(() => {
    if (canvasRef.current) {
      drawChart(canvasRef.current);
    }
  }, [drawChart]);

  // High-DPI PNG Downloader
  const handleDownloadPng = () => {
    const exportCanvas = document.createElement('canvas');
    drawChart(exportCanvas, true);
    const link = document.createElement('a');
    link.download = `railway_radar_${activeTab}_hpbw${radar.horizontalHpbwDeg}deg_${
      new Date().toISOString().split('T')[0]
    }.png`;
    link.href = exportCanvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="flex flex-col h-full rounded-lg p-3 overflow-hidden shadow-xl border transition-colors"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Chart Navigation Tabs & Action Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b text-xs transition-colors"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-1 overflow-x-auto">
          {(
            [
              { id: 'polar', label: 'Polar Pattern', icon: Compass },
              { id: 'gain_vs_angle', label: 'Gain vs. Angle', icon: ChartIcon },
              { id: 'range_vs_angle', label: 'Detection Range', icon: Activity },
              { id: 'power_vs_range', label: 'Pr vs. Distance', icon: Layers },
              { id: 'blind_zone_sweep', label: 'Blind-Zone Sweep', icon: Activity },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="px-2.5 py-1 rounded font-medium transition-colors flex items-center gap-1.5 border"
                style={{
                  backgroundColor: isActive ? theme.accentBg : 'transparent',
                  borderColor: isActive ? theme.accentBorder : 'transparent',
                  color: isActive ? theme.accentText : 'var(--text-secondary)',
                }}
              >
                <Icon className="w-3.5 h-3.5" style={isActive ? { color: theme.accent } : undefined} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Export & Actions */}
        <div className="flex items-center gap-2">
          {activeTab === 'blind_zone_sweep' && (
            <button
              onClick={onRunSweep}
              disabled={isSweeping}
              className="px-2.5 py-1 text-white rounded font-medium transition-colors flex items-center gap-1 disabled:opacity-50"
              style={{ backgroundColor: theme.borderHighlight }}
            >
              {isSweeping ? 'Sweeping...' : 'Run Beamwidth Sweep'}
            </button>
          )}

          <label
            className="flex items-center gap-1 text-[11px] cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <input
              type="checkbox"
              checked={lightModeExport}
              onChange={(e) => setLightModeExport(e.target.checked)}
              className="rounded"
              style={{ accentColor: theme.accent }}
            />
            Light PNG
          </label>

          <button
            onClick={handleDownloadPng}
            title="Download Publication-Grade 2x PNG Chart"
            className="p-1 px-2 border rounded transition-colors flex items-center gap-1 text-xs"
            style={{
              backgroundColor: 'var(--bg-card-subtle)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <Download className="w-3.5 h-3.5" style={{ color: theme.accent }} />
            Save PNG
          </button>
        </div>
      </div>

      {/* Main Canvas Chart Area */}
      <div className="relative flex-1 w-full min-h-[220px] mt-2">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>
    </div>
  );
};
