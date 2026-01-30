import type { Config } from 'tailwindcss';
import lineClamp from '@tailwindcss/line-clamp';
import animate from 'tailwindcss-animate';

export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'hsl(var(--bg))',
        panel: 'hsl(var(--panel))',
        card: 'hsl(var(--card))',
        muted: 'hsl(var(--muted))',
        text: 'hsl(var(--text))',
        subtext: 'hsl(var(--subtext))',
        border: 'hsl(var(--border))',
        accent: 'hsl(var(--accent))',
        accent2: 'hsl(var(--accent-2))',
        success: 'hsl(var(--success))',
        warning: 'hsl(var(--warning))',
        danger: 'hsl(var(--danger))',
      },
      boxShadow: {
        glow: '0 0 30px rgba(94, 234, 212, 0.15)',
        float: '0 25px 60px rgba(5, 15, 30, 0.6)',
      },
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui'],
        display: ['"Space Grotesk"', 'Manrope', 'sans-serif'],
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        shimmer: 'shimmer 2s linear infinite',
        float: 'float 6s ease-in-out infinite',
      },
    },
  },
  plugins: [lineClamp, animate],
} satisfies Config;
