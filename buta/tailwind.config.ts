import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // ボドゲ広場の駄菓子屋レトロ。緑のラシャは使わない
        paper: {
          DEFAULT: '#fff3d6',
          dot: '#f1ddae',
          card: '#fffaf0',
          tint: '#fdeec9',
        },
        ink: {
          DEFAULT: '#4a3524',
          mid: '#5c4733',
        },
        pop: '#ffd277',
        card: {
          red: '#c22f2a',
          black: '#4a3524',
          bg: '#fffaf0',
          border: '#4a3524',
        },
      },
      backgroundImage: {
        'paper-dots': 'radial-gradient(#f1ddae 2.5px, transparent 2.6px)',
        'card-back': 'repeating-linear-gradient(45deg, #cf4b3c 0px, #cf4b3c 8px, #b43a2d 8px, #b43a2d 16px)',
      },
      keyframes: {
        'card-flip': {
          '0%':   { transform: 'rotateY(0deg) scale(1)' },
          '50%':  { transform: 'rotateY(90deg) scale(1.1)' },
          '100%': { transform: 'rotateY(0deg) scale(1)' },
        },
        'card-move': {
          '0%':   { transform: 'translate(0, 0) scale(1)' },
          '50%':  { transform: 'translate(var(--tx), var(--ty)) scale(1.2)' },
          '100%': { transform: 'translate(var(--tx), var(--ty)) scale(1)' },
        },
        'penalty-shake': {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%':      { transform: 'translateX(-8px)' },
          '40%':      { transform: 'translateX(8px)' },
          '60%':      { transform: 'translateX(-6px)' },
          '80%':      { transform: 'translateX(6px)' },
        },
        'pile-glow': {
          '0%, 100%': { boxShadow: '0 0 8px 2px rgba(239,68,68,0.4)' },
          '50%':      { boxShadow: '0 0 24px 8px rgba(239,68,68,0.8)' },
        },
        'float-in': {
          '0%':   { opacity: '0', transform: 'translateY(20px) scale(0.8)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'pulse-ring': {
          '0%':   { transform: 'scale(1)', opacity: '1' },
          '100%': { transform: 'scale(1.5)', opacity: '0' },
        },
        'card-land': {
          '0%':   { transform: 'scale(1.22) translateY(-12px)', opacity: '0.5' },
          '65%':  { transform: 'scale(0.97) translateY(2px)',   opacity: '1' },
          '100%': { transform: 'scale(1) translateY(0)',         opacity: '1' },
        },
        'card-lift': {
          '0%':   { transform: 'translateY(0) scale(1)',       opacity: '1' },
          '100%': { transform: 'translateY(-8px) scale(1.08)', opacity: '0.65' },
        },
        'pulse-subtle': {
          '0%, 100%': { transform: 'scale(1)',    opacity: '0.85' },
          '50%':      { transform: 'scale(1.04)', opacity: '1' },
        },
        'bounce-in': {
          '0%':   { opacity: '0', transform: 'translateY(16px) scale(0.95)' },
          '60%':  { opacity: '1', transform: 'translateY(-4px) scale(1.02)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        'card-flip':    'card-flip 0.4s ease-in-out',
        'card-move':    'card-move 0.5s ease-in-out forwards',
        'penalty-shake':'penalty-shake 0.5s ease-in-out',
        'pile-glow':    'pile-glow 1s ease-in-out infinite',
        'float-in':     'float-in 0.3s ease-out',
        'pulse-ring':   'pulse-ring 1s ease-out infinite',
        'card-land':    'card-land 0.35s ease-out',
        'card-lift':    'card-lift 0.18s ease-out forwards',
        'pulse-subtle': 'pulse-subtle 1.5s ease-in-out infinite',
        'bounce-in':    'bounce-in 0.4s ease-out',
      },
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
