export type ThemeId = 'obsidian' | 'carbon' | 'emerald' | 'amber' | 'cobalt' | 'graphite';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  badge: string;
  iconColor: string;
  // Surfaces
  bgWorkspace: string;
  bgPanel: string;
  bgPanelHeader: string;
  bgCard: string;
  bgCardSubtle: string;
  bgInput: string;
  // Borders
  borderSubtle: string;
  borderStrong: string;
  borderHighlight: string;
  // Typography
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  // Accents
  accent: string;
  accentHover: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  // Chart Canvas Specifics
  chartBg: string;
  chartGrid: string;
  chartAxis: string;
  chartLive: string;
  chartBaseline: string;
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  obsidian: {
    id: 'obsidian',
    name: 'Industrial Lab (Default)',
    badge: 'LAB',
    iconColor: '#D97706',
    bgWorkspace: '#ECEEF2',
    bgPanel: '#F8F9FA',
    bgPanelHeader: '#F1F3F6',
    bgCard: '#FFFFFF',
    bgCardSubtle: '#F3F4F6',
    bgInput: '#E5E7EB',
    borderSubtle: '#D1D5DB',
    borderStrong: '#9CA3AF',
    borderHighlight: '#D97706',
    textPrimary: '#111827',
    textSecondary: '#374151',
    textMuted: '#6B7280',
    accent: '#D97706',
    accentHover: '#B45309',
    accentBg: 'rgba(217, 119, 6, 0.12)',
    accentBorder: 'rgba(217, 119, 6, 0.4)',
    accentText: '#B45309',
    chartBg: '#FFFFFF',
    chartGrid: '#E5E7EB',
    chartAxis: '#9CA3AF',
    chartLive: '#D97706',
    chartBaseline: '#0F766E',
  },
  emerald: {
    id: 'emerald',
    name: 'Tactical Radar (Emerald CRT)',
    badge: 'TACTICAL',
    iconColor: '#10B981',
    bgWorkspace: '#050B08',
    bgPanel: '#0A130E',
    bgPanelHeader: '#060E0A',
    bgCard: '#0F1C16',
    bgCardSubtle: '#0B1711',
    bgInput: '#13241C',
    borderSubtle: '#172C21',
    borderStrong: '#214232',
    borderHighlight: '#059669',
    textPrimary: '#ECFDF5',
    textSecondary: '#A7F3D0',
    textMuted: '#4B7A65',
    accent: '#10B981',
    accentHover: '#34D399',
    accentBg: 'rgba(16, 185, 129, 0.14)',
    accentBorder: 'rgba(16, 185, 129, 0.45)',
    accentText: '#34D399',
    chartBg: '#0A130E',
    chartGrid: '#172C21',
    chartAxis: '#214232',
    chartLive: '#10B981',
    chartBaseline: '#F59E0B',
  },
  amber: {
    id: 'amber',
    name: 'Avionics CRT (Amber Cockpit)',
    badge: 'AVIONICS',
    iconColor: '#F59E0B',
    bgWorkspace: '#0B0905',
    bgPanel: '#14100A',
    bgPanelHeader: '#0E0B07',
    bgCard: '#1D170F',
    bgCardSubtle: '#17120C',
    bgInput: '#261F14',
    borderSubtle: '#2D2316',
    borderStrong: '#42331F',
    borderHighlight: '#D97706',
    textPrimary: '#FFFBEB',
    textSecondary: '#FDE68A',
    textMuted: '#7D633D',
    accent: '#F59E0B',
    accentHover: '#FBBF24',
    accentBg: 'rgba(245, 158, 11, 0.15)',
    accentBorder: 'rgba(245, 158, 11, 0.45)',
    accentText: '#FBBF24',
    chartBg: '#14100A',
    chartGrid: '#2D2316',
    chartAxis: '#42331F',
    chartLive: '#F59E0B',
    chartBaseline: '#38BDF8',
  },
  cobalt: {
    id: 'cobalt',
    name: 'Deep Aerospace (Cobalt Navy)',
    badge: 'NAVY',
    iconColor: '#3B82F6',
    bgWorkspace: '#060A14',
    bgPanel: '#0C1322',
    bgPanelHeader: '#080E1A',
    bgCard: '#121C30',
    bgCardSubtle: '#0E1728',
    bgInput: '#17243E',
    borderSubtle: '#1C2C4A',
    borderStrong: '#2A416D',
    borderHighlight: '#2563EB',
    textPrimary: '#EFF6FF',
    textSecondary: '#BFDBFE',
    textMuted: '#4E6A9C',
    accent: '#3B82F6',
    accentHover: '#60A5FA',
    accentBg: 'rgba(59, 130, 246, 0.15)',
    accentBorder: 'rgba(59, 130, 246, 0.45)',
    accentText: '#60A5FA',
    chartBg: '#0C1322',
    chartGrid: '#1C2C4A',
    chartAxis: '#2A416D',
    chartLive: '#3B82F6',
    chartBaseline: '#F59E0B',
  },
  graphite: {
    id: 'graphite',
    name: 'Titanium Stealth (Monochrome)',
    badge: 'TITANIUM',
    iconColor: '#E2E8F0',
    bgWorkspace: '#0A0A0A',
    bgPanel: '#121212',
    bgPanelHeader: '#0D0D0D',
    bgCard: '#1A1A1A',
    bgCardSubtle: '#151515',
    bgInput: '#222222',
    borderSubtle: '#262626',
    borderStrong: '#3A3A3A',
    borderHighlight: '#737373',
    textPrimary: '#FAFAFA',
    textSecondary: '#E5E5E5',
    textMuted: '#737373',
    accent: '#E2E8F0',
    accentHover: '#FFFFFF',
    accentBg: 'rgba(226, 232, 240, 0.12)',
    accentBorder: 'rgba(226, 232, 240, 0.35)',
    accentText: '#FFFFFF',
    chartBg: '#121212',
    chartGrid: '#262626',
    chartAxis: '#3A3A3A',
    chartLive: '#E2E8F0',
    chartBaseline: '#F59E0B',
  },
  carbon: {
    id: 'carbon',
    name: 'Carbon Dark Mode',
    badge: 'DARK',
    iconColor: '#F59E0B',
    bgWorkspace: '#111113',
    bgPanel: '#18181B',
    bgPanelHeader: '#141417',
    bgCard: '#1F1F23',
    bgCardSubtle: '#1A1A1E',
    bgInput: '#27272A',
    borderSubtle: '#2E2E32',
    borderStrong: '#3F3F46',
    borderHighlight: '#D97706',
    textPrimary: '#FAFAFA',
    textSecondary: '#D4D4D8',
    textMuted: '#71717A',
    accent: '#F59E0B',
    accentHover: '#FBBF24',
    accentBg: 'rgba(245, 158, 11, 0.14)',
    accentBorder: 'rgba(245, 158, 11, 0.4)',
    accentText: '#FBBF24',
    chartBg: '#18181B',
    chartGrid: '#2E2E32',
    chartAxis: '#3F3F46',
    chartLive: '#F59E0B',
    chartBaseline: '#10B981',
  },
};
