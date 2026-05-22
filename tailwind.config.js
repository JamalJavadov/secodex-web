/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        atlas: {
          background: '#121316',
          surface: '#121316',
          'surface-container-lowest': '#0d0e10',
          'surface-container-low': '#1b1c1e',
          'surface-container': '#1f2022',
          'surface-container-high': '#292a2c',
          'surface-container-highest': '#343537',
          'on-background': '#e3e2e5',
          'on-surface': '#e3e2e5',
          'on-surface-variant': '#bbcac6',
          outline: '#859490',
          'outline-variant': '#3c4a47',
          primary: '#5ff3e1',
          'on-primary': '#003732',
          secondary: '#b9c3ff',
          tertiary: '#ffd4b0',
          error: '#ffb4ab',
        },
        ink: {
          950: '#05070d',
          900: '#080d18',
          800: '#0c1424',
          700: '#111c30',
        },
        cyan: {
          pulse: '#00e5ff',
          soft: '#76f4ff',
        },
        violet: {
          pulse: '#8f5cff',
          soft: '#b99cff',
        },
        red: {
          alert: '#ff354a',
          soft: '#ff9aa3',
        },
      },
      fontFamily: {
        display: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      spacing: {
        15: 'var(--nav-height)',
      },
      boxShadow: {
        glow: '0 0 48px rgba(0, 229, 255, 0.16)',
        violet: '0 0 56px rgba(143, 92, 255, 0.14)',
        red: '0 0 42px rgba(255, 53, 74, 0.16)',
      },
      backgroundImage: {
        'radial-cyan': 'radial-gradient(circle at 30% 20%, rgba(0,229,255,.22), transparent 34%)',
        'radial-violet': 'radial-gradient(circle at 78% 12%, rgba(143,92,255,.18), transparent 32%)',
      },
    },
  },
  plugins: [],
};
