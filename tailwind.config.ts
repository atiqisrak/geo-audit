import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Palette ported from the myfi "Portfolio style": one lime accent on near-black ink.
        volt: '#D4F16C',
        leaf: '#9BC53D',
        ink: '#111111',
        soft: '#555555',
        muted: '#6B6B6B',
        mist: '#F3F3F1',
        hair: '#EDEDEA',
        edge: '#D6D6D2',
        ok: '#22A35A',
      },
      letterSpacing: {
        tightest: '-0.05em',
        eyebrow: '0.14em',
      },
    },
  },
  plugins: [],
};

export default config;
