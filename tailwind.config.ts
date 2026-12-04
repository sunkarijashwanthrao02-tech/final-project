import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f3f6fb',
          100: '#e4eaf5',
          200: '#c6d3e8',
          300: '#9cb1d3',
          400: '#566f9e',
          500: '#4869a0',
          600: '#365285',
          700: '#2c426c',
          800: '#1b2b4b',
          900: '#111c33',
          950: '#0a1224',
        },
        electric: {
          50: '#eef5ff',
          100: '#d9e8ff',
          200: '#bcd8ff',
          300: '#8ec0ff',
          400: '#599dff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        violet: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
      },
      fontFamily: {
        sans: [
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
        display: [
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 1px 2px rgba(10, 18, 36, 0.04), 0 12px 32px -16px rgba(10, 18, 36, 0.18)',
        lift: '0 2px 4px rgba(10, 18, 36, 0.05), 0 24px 48px -24px rgba(10, 18, 36, 0.32)',
        glow: '0 0 0 1px rgba(59, 130, 246, 0.25), 0 18px 40px -18px rgba(59, 130, 246, 0.55)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      maxWidth: {
        content: '76rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 320ms ease-out both',
      },
    },
  },
  plugins: [],
};

export default config;
