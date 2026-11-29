import React from 'react';
import {
  Radio,
  Camera,
  HelpCircle,
  FileDown,
} from 'lucide-react';
import { CameraPreset } from '../scene/CameraPresetController';
import { ThemeSelector } from './ThemeSelector';
import { useTheme } from '../theme/ThemeContext';

interface TopNavProps {
  cameraPreset: CameraPreset;
  onSelectCameraPreset: (preset: CameraPreset) => void;
  onOpenHelp: () => void;
  onOpenExport: () => void;
  onResetScenario: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  cameraPreset,
  onSelectCameraPreset,
  onOpenHelp,
  onOpenExport,
}) => {
  const { theme } = useTheme();

  return (
    <header
      className="h-11 border-b px-3.5 flex items-center justify-between select-none z-20 transition-colors"
      style={{
        backgroundColor: 'var(--bg-panel-header)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Left: Instrument Identity */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className="w-7 h-7 rounded border flex items-center justify-center flex-shrink-0 transition-colors"
          style={{
            backgroundColor: theme.accentBg,
            borderColor: theme.accentBorder,
            color: theme.accent,
          }}
        >
          <Radio className="w-3.5 h-3.5" />
        </div>
        <div className="min-w-0 flex items-baseline gap-2.5">
          <h1 className="font-semibold text-xs sm:text-[13px] tracking-wider uppercase truncate">
            Wide-Beam 3D Railway Radar
          </h1>
          <span
            className="hidden sm:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded-sm border leading-none"
            style={{
              backgroundColor: theme.accentBg,
              borderColor: theme.accentBorder,
              color: theme.accentText,
            }}
          >
            v1.0
          </span>
          <span
            className="hidden xl:inline-block text-[11px] font-mono truncate border-l pl-2.5"
            style={{
              color: 'var(--text-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            Beamwidth · RF Gain · Blind-Zone Analyzer
          </span>
        </div>
      </div>

      {/* Right: Camera Presets, Theme & Actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Camera Preset Segmented Control */}
        <div
          className="hidden md:flex items-center border rounded overflow-hidden text-xs"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <span
            className="px-2 py-1 text-[10px] uppercase font-mono flex items-center gap-1 border-r"
            style={{
              color: 'var(--text-muted)',
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-panel)',
            }}
          >
            <Camera className="w-3 h-3" style={{ color: theme.accent }} />
            <span>Cam</span>
          </span>
          {(
            [
              { id: 'three-quarter', label: '3/4 Front' },
              { id: 'front', label: 'Front' },
              { id: 'top-down', label: 'Top-Down' },
              { id: 'side', label: 'Side' },
            ] as const
          ).map((item, idx) => {
            const active = cameraPreset === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectCameraPreset(item.id)}
                className={`px-2.5 py-1 text-[11px] font-mono transition-colors ${
                  idx > 0 ? 'border-l' : ''
                }`}
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: active ? theme.accentBg : 'transparent',
                  color: active ? theme.accentText : 'var(--text-secondary)',
                  fontWeight: active ? 600 : 400,
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Theme Palette Switcher */}
        <ThemeSelector />

        {/* Export Data Button */}
        <button
          onClick={onOpenExport}
          className="px-2.5 py-1 rounded border flex items-center gap-1.5 text-[11px] font-medium transition-colors hover:brightness-110"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
          title="Export CSV data and scenario JSON"
        >
          <FileDown className="w-3.5 h-3.5" style={{ color: theme.accent }} />
          <span className="hidden sm:inline">Export</span>
        </button>

        {/* Help & Scope Boundaries */}
        <button
          onClick={onOpenHelp}
          className="p-1.5 rounded border transition-colors hover:brightness-110"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
          title="Assumptions, v1 Limitations & Research Scope"
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
