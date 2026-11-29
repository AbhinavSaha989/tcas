/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        theme: {
          workspace: 'var(--bg-workspace)',
          panel: 'var(--bg-panel)',
          header: 'var(--bg-panel-header)',
          card: 'var(--bg-card)',
          subtle: 'var(--bg-card-subtle)',
          input: 'var(--bg-input)',
          border: 'var(--border-subtle)',
          borderStrong: 'var(--border-strong)',
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
          accent: 'var(--accent)',
          accentHover: 'var(--accent-hover)',
          accentBg: 'var(--accent-bg)',
          accentBorder: 'var(--accent-border)',
          accentText: 'var(--accent-text)',
        },
        radar: {
          dark: '#0B111E',
          panel: '#111827',
          border: '#1F2937',
          accent: '#06B6D4',
          highlight: '#38BDF8',
          detected: '#10B981',
          below: '#F59E0B',
          outside: '#EF4444',
          textMuted: '#94A3B8',
          textLight: '#F1F5F9',
        }
      }
    },
  },
  plugins: [],
}
