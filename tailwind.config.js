/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        paper: {
          50: '#FAF8F5',
          100: '#F3EFE8',
          200: '#E7E0D5',
        },
        brand: {
          50: '#fff2f0',
          100: '#ffe1dc',
          500: '#ff4f38',
          600: '#e83822',
          700: '#c32a17',
        },
      },
      keyframes: {
        'fade-slide-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '70%': { transform: 'scale(1.015)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px) rotate(-2deg)' },
          '50%': { transform: 'translateY(-10px) rotate(-0.5deg)' },
        },
        'float-reverse': {
          '0%, 100%': { transform: 'translateY(0px) rotate(3deg)' },
          '50%': { transform: 'translateY(9px) rotate(1deg)' },
        },
        'word-swap': {
          '0%': { opacity: '0', transform: 'translateY(14px)', filter: 'blur(4px)' },
          '15%, 85%': { opacity: '1', transform: 'translateY(0)', filter: 'blur(0px)' },
          '100%': { opacity: '0', transform: 'translateY(-14px)', filter: 'blur(4px)' },
        },
      },
      animation: {
        'fade-slide-up': 'fade-slide-up 280ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'pop-in': 'pop-in 240ms cubic-bezier(0.22, 1, 0.36, 1) both',
        marquee: 'marquee 32s linear infinite',
        'float-slow': 'float-slow 6s ease-in-out infinite',
        'float-reverse': 'float-reverse 7s ease-in-out infinite',
        'word-swap': 'word-swap 2.8s cubic-bezier(0.22, 1, 0.36, 1) infinite',
      },
    },
  },
  plugins: [],
};
