/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gitm: {
          /* Integrated Palette: Moroccan Flag + Tech Blue */
          red: '#B4552D',
      clay: '#B4552D',
      clayDeep: '#8F3E1E',
      claySoft: '#EEF4FB',
      sand: '#FFFFFF',
      sandDeep: '#E2E8F0',
      paper: '#FFFFFF',
      gold: '#C99B2F',
      goldDeep: '#9C7A1E',
      goldSoft: '#EEF4FB',
      palm: '#0F2A4A',
      palmDeep: '#0B1B30',
      palmSoft: '#EEF4FB',
      ink: '#17233B',
      inkSoft: '#5B6B82', // Moroccan Red
          green: '#0F2A4A', // Moroccan Green
          blue: '#1D6FE0', // Palm Green - warm palette, no blue
          cyan: '#19B8D6', // Modern Tech Cyan
          
          /* Dark backgrounds for Dark Mode */
          dark: '#0B1B30', 
          cardDark: '#12263F', 
          borderDark: '#23405F',
          
          /* Light backgrounds (Restoring pure white as base) */
          light: '#FFFFFF', // Restored pure white base
          cardLight: '#FFFFFF', // Very subtle off-white for cards
          borderLight: '#E2E8F0',

          textDark: '#FFFFFF',
          textLight: '#17233B',
          mutedDark: '#A9BCD4',
          mutedLight: '#5B6B82'
        }
      },
      fontFamily: {
        sans: ['Cairo', 'Inter', 'Noto Sans Tifinagh', 'sans-serif'],
        heading: ['Amiri', 'Fraunces', 'Cairo', 'Noto Sans Tifinagh', 'serif'],
      display: ['Amiri', 'Fraunces', 'Cairo', 'Noto Sans Tifinagh', 'serif'],
      },
      boxShadow: {
        '3d': '0 24px 48px -24px rgba(15, 42, 74, 0.35), 0 4px 12px -4px rgba(15, 42, 74, 0.15)',
        '3d-hover': '0 32px 64px -24px rgba(15, 42, 74, 0.4), 0 8px 20px -6px rgba(15, 42, 74, 0.2)',
        'soft': '0 10px 30px -12px rgba(15, 42, 74, 0.18)',
      },
      animation: {
        'marquee': 'marquee 40s linear infinite',
        'fade-in-up': 'fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        }
      },
    },
  },
  plugins: [],
}
