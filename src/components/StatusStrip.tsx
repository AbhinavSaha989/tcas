import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { useTheme } from '../theme/ThemeContext';

interface StatusStripProps {
  isPlaying: boolean;
  trainZ: number;
  trainSpeedMps: number;
}

export const StatusStrip: React.FC<StatusStripProps> = ({
  isPlaying,
  trainZ,
  trainSpeedMps,
}) => {
  const { theme } = useTheme();

  return (
    <footer
      className="h-6 border-t px-3.5 flex items-center justify-between text-[10px] font-mono select-none z-20 transition-colors"
      style={{
        backgroundColor: 'var(--bg-panel-header)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-muted)',
      }}
    >
      {/* Simulation status */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span
            className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'animate-pulse' : ''}`}
            style={{ backgroundColor: isPlaying ? '#10B981' : theme.accent }}
          />
          <span
            className="font-semibold uppercase tracking-wider"
            style={{ color: isPlaying ? '#10B981' : 'var(--text-primary)' }}
          >
            {isPlaying ? 'Sim Running' : 'Standby'}
          </span>
        </div>
        <span
          className="hidden sm:inline border-l pl-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          Z: <span style={{ color: 'var(--text-secondary)' }}>{trainZ.toFixed(1)} m</span>
          {' · '}
          V: <span style={{ color: 'var(--text-secondary)' }}>{trainSpeedMps} m/s</span>
        </span>
      </div>

      {/* Model Disclaimer */}
      <div className="hidden lg:flex items-center gap-1.5 text-amber-400/80 truncate max-w-xl">
        <ShieldAlert className="w-3 h-3 flex-shrink-0" />
        <span className="truncate">
          Idealized Engineering Simulation (Gaussian main-lobe, free-space monostatic radar). Not railway-certified.
        </span>
      </div>

      {/* Standard Units Reference */}
      <div className="flex items-center gap-2 uppercase tracking-wider">
        <span>m · ° · GHz · dBm · dBi · m²</span>
      </div>
    </footer>
  );
};
