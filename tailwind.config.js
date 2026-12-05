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
      claySoft: '#F3E2D6',
      sand: '#F6EFE3',
      sandDeep: '#EFE3CE',
      paper: '#FFFDF7',
      gold: '#C99B2F',
      goldDeep: '#9C7A1E',
      goldSoft: '#F6EBCE',
      palm: '#1E4D3B',
      palmDeep: '#143626',
      palmSoft: '#DFEAE2',
      ink: '#2B2118',
      inkSoft: '#4A3A28', // Moroccan Red
          green: '#006233', // Moroccan Green
          blue: '#1E4D3B', // Palm Green - warm palette, no blue
          cyan: '#B4552D', // Modern Tech Cyan
          
          /* Dark backgrounds for Dark Mode */
          dark: '#171310', 
          cardDark: '#221B14', 
          borderDark: '#3A2F22',
          
          /* Light backgrounds (Restoring pure white as base) */
          light: '#F6EFE3', // Restored pure white base
          cardLight: '#FFFDF7', // Very subtle off-white for cards
          borderLight: '#E7DCC6',

          textDark: '#F6EFE3',
          textLight: '#2B2118',
          mutedDark: '#C9BBA6',
          mutedLight: '#6B5D4A'
        }
      },
      fontFamily: {
        sans: ['Cairo', 'Inter', 'Noto Sans Tifinagh', 'sans-serif'],
        heading: ['Amiri', 'Fraunces', 'Cairo', 'Noto Sans Tifinagh', 'serif'],
      display: ['Amiri', 'Fraunces', 'Cairo', 'Noto Sans Tifinagh', 'serif'],
      },
      boxShadow: {
        '3d': '0 24px 48px -24px rgba(43, 33, 24, 0.35), 0 4px 12px -4px rgba(43, 33, 24, 0.15)',
        '3d-hover': '0 32px 64px -24px rgba(43, 33, 24, 0.4), 0 8px 20px -6px rgba(43, 33, 24, 0.2)',
        'soft': '0 10px 30px -12px rgba(43, 33, 24, 0.18)',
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
