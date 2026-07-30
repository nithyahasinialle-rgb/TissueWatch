/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        clinical: {
          900: '#0b1329',
          800: '#111e38',
          700: '#1b2b4c',
          600: '#263b66',
          500: '#344e85',
          400: '#4c6cb0',
          300: '#7595d6',
          200: '#a7bef0',
          100: '#dce6fa',
          50: '#f0f5ff'
        },
        tealAccent: {
          500: '#0d9488',
          400: '#14b8a6',
          300: '#2dd4bf'
        },
        alertRed: {
          500: '#ef4444',
          600: '#dc2626'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      }
    },
  },
  plugins: [],
}
