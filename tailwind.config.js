/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#101010',
        surface: '#1C1C1C',
        surface2: '#262626',
        line: '#2E2E2E',
        lime: { DEFAULT: '#B6F23A', 600: '#9AD62A', 100: '#E9FBB8' },
        mute: '#A3A3A3',
      },
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'] },
      borderRadius: { '2xl': '1.25rem', '3xl': '1.75rem' },
      boxShadow: { glow: '0 0 40px -8px rgba(182,242,58,.45)' },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(12px)' }, '100%': { opacity: 1, transform: 'none' } },
        pulseSoft: { '0%,100%': { opacity: 1 }, '50%': { opacity: .5 } },
      },
      animation: { fadeUp: 'fadeUp .5s ease both', pulseSoft: 'pulseSoft 1.6s ease-in-out infinite' },
    },
  },
  plugins: [],
}
