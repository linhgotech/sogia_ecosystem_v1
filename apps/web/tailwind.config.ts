import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './contexts/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        neu: {
          base: '#eef2f7',
          surface: '#eef2f7',
          dark: '#d1d9e6',
          darker: '#a3b1c6',
          accent: '#f59e0b',
          accentHover: '#d97706',
          orange: '#ea580c',
          text: '#1e293b',
          textMuted: '#64748b',
        },
        brand: {
          teal: '#0D5C75',
          tealDark: '#093F51',
          gold: '#f59e0b',
          goldLight: '#fef3c7',
        },
      },
      boxShadow: {
        'neu': '8px 8px 18px #d1d9e6, -8px -8px 18px #ffffff',
        'neu-sm': '4px 4px 10px #d1d9e6, -4px -4px 10px #ffffff',
        'neu-lg': '12px 12px 26px #cacedb, -12px -12px 26px #ffffff',
        'neu-inset': 'inset 3px 3px 7px #d1d9e6, inset -3px -3px 7px #ffffff',
        'neu-inset-sm': 'inset 2px 2px 5px #d1d9e6, inset -2px -2px 5px #ffffff',
        'neu-orange': '4px 4px 12px rgba(245, 158, 11, 0.35), -4px -4px 12px #ffffff',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
