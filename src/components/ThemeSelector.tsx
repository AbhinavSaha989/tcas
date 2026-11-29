import React, { useState, useRef, useEffect } from 'react';
import { Palette, Check, ChevronDown } from 'lucide-react';
import { useTheme } from '../theme/ThemeContext';
import { ThemeId } from '../theme/theme';

export const ThemeSelector: React.FC = () => {
  const { theme, themeId, setThemeId, availableThemes } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="px-2.5 py-1.5 rounded-md border flex items-center gap-2 text-xs font-medium transition-all"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
        title="Change Panel Color Scheme"
      >
        <span
          className="w-2.5 h-2.5 rounded-full ring-2 ring-white/10"
          style={{ backgroundColor: theme.accent }}
        />
        <span className="hidden sm:inline font-mono text-[11px] font-semibold">
          {theme.badge}
        </span>
        <ChevronDown className="w-3 h-3 text-slate-400" />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-1.5 w-60 rounded-lg border shadow-2xl p-1.5 z-50 text-xs backdrop-blur-md"
          style={{
            backgroundColor: 'var(--bg-panel)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 border-b border-white/5 mb-1 flex items-center gap-1.5">
            <Palette className="w-3 h-3 text-cyan-400" />
            Panel Color Schemes
          </div>
          <div className="space-y-1">
            {availableThemes.map((t) => {
              const isSelected = t.id === themeId;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setThemeId(t.id);
                    setIsOpen(false);
                  }}
                  className={`w-full px-2.5 py-1.5 rounded-md flex items-center justify-between text-left transition-colors ${
                    isSelected ? 'font-semibold' : 'opacity-85 hover:opacity-100'
                  }`}
                  style={{
                    backgroundColor: isSelected ? t.accentBg : 'transparent',
                    color: isSelected ? t.accentText : 'var(--text-primary)',
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0 shadow-sm"
                      style={{ backgroundColor: t.accent }}
                    />
                    <div className="flex flex-col">
                      <span className="font-medium text-[11px] leading-tight">
                        {t.name}
                      </span>
                    </div>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5" style={{ color: t.accent }} />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
