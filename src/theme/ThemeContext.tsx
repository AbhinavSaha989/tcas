import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeConfig, ThemeId, THEMES } from './theme';

interface ThemeContextType {
  theme: ThemeConfig;
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
  availableThemes: ThemeConfig[];
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeId, setThemeId] = useState<ThemeId>('obsidian');
  const theme = THEMES[themeId] || THEMES.obsidian;

  // Apply CSS variables to root element whenever theme changes
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--bg-workspace', theme.bgWorkspace);
    root.style.setProperty('--bg-panel', theme.bgPanel);
    root.style.setProperty('--bg-panel-header', theme.bgPanelHeader);
    root.style.setProperty('--bg-card', theme.bgCard);
    root.style.setProperty('--bg-card-subtle', theme.bgCardSubtle);
    root.style.setProperty('--bg-input', theme.bgInput);

    root.style.setProperty('--border-subtle', theme.borderSubtle);
    root.style.setProperty('--border-strong', theme.borderStrong);
    root.style.setProperty('--border-highlight', theme.borderHighlight);

    root.style.setProperty('--text-primary', theme.textPrimary);
    root.style.setProperty('--text-secondary', theme.textSecondary);
    root.style.setProperty('--text-muted', theme.textMuted);

    root.style.setProperty('--accent', theme.accent);
    root.style.setProperty('--accent-hover', theme.accentHover);
    root.style.setProperty('--accent-bg', theme.accentBg);
    root.style.setProperty('--accent-border', theme.accentBorder);
    root.style.setProperty('--accent-text', theme.accentText);

    document.body.style.backgroundColor = theme.bgWorkspace;
    document.body.style.color = theme.textPrimary;
  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeId,
        setThemeId,
        availableThemes: Object.values(THEMES),
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
