/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FAFAF8',
        ink: '#1B1B18',
        'ink-soft': '#4A4A44',
        line: '#E4E1D8',
        forest: {
          DEFAULT: '#1F3D2B',
          light: '#2C5A3E',
          dark: '#142A1D',
        },
        brass: {
          DEFAULT: '#A6875C',
          light: '#C4A97F',
        },
        brick: '#B23A2E',
        dark: {
          bg: '#121212',
          surface: '#1A1A1A',
          text: '#EDEAE4',
        },
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
        body: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      letterSpacing: {
        tag: '0.14em',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.5s ease-out forwards',
      },
    },
  },
  plugins: [],
};
