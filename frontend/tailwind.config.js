/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#F0FDF4',
          100: '#DCFCE7',
          200: '#BBF7D0',
          300: '#86EFAC',
          400: '#4ADE80',
          500: '#22C55E',
          600: '#16A34A',
          700: '#15803D',
          800: '#166534',
          900: '#14532D',
          950: '#052E16',
        },
        sage: {
          50: '#F4F7F4',
          100: '#E8EFE8',
          200: '#D2DFD2',
          300: '#B0C6B0',
          400: '#8AA88A',
          500: '#6C8C6C',
          600: '#547054',
          700: '#435843',
        },
        surface: {
          DEFAULT: '#FAFAF9',
          card: '#FFFFFF',
          muted: '#F5F5F4',
          border: '#E7E5E4',
        },
        charcoal: {
          DEFAULT: '#1C1917',
          muted: '#78716C',
          light: '#A8A29E',
        },
        cpcb: {
          good: '#059669',
          satisfactory: '#65A30D',
          moderate: '#D97706',
          poor: '#EA580C',
          veryPoor: '#DC2626',
          severe: '#7F1D1D',
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px -1px rgba(0, 0, 0, 0.04)',
        'card-hover': '0 4px 6px -1px rgba(0, 0, 0, 0.06), 0 2px 4px -2px rgba(0, 0, 0, 0.04)',
      }
    },
  },
  plugins: [],
}
