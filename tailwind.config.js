/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          red: '#9B1C2E',
          redDark: '#6E1522',
          amber: '#D97706',
          emerald: '#15803D',
          slate: '#0F172A',
        },
        client: {
          bg: '#F8F9FA',
          surface: '#FFFFFF',
          border: '#E5E7EB',
        },
        ops: {
          bg: '#0F172A',
          surface: '#1E293B',
          border: '#334155',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-red': 'pulseRed 1.2s ease-in-out infinite',
        'slide-up': 'slideUp 0.3s ease-out',
        'fade-in': 'fadeIn 0.25s ease-out',
      },
      keyframes: {
        pulseRed: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(234, 29, 44, 0.6)' },
          '50%': { boxShadow: '0 0 0 10px rgba(234, 29, 44, 0)' },
        },
        slideUp: {
          from: { transform: 'translateY(12px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
