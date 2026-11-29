import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#f7f1ea',
        paper: '#fffdfa',
        blush: { DEFAULT: '#f3dcdc', deep: '#e8c4c4' },
        sage: { DEFAULT: '#9caf88', light: '#e6ede0', deep: '#55694a' },
        berry: { DEFAULT: '#8f5463', dark: '#744351' },
        ink: '#3a3535',
        muted: '#6f6666',
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
