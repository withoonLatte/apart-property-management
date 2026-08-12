/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F5F3FF',
          100: '#E0F2FE',
          200: '#C084FC',
          300: '#00c6ff',
          400: '#6366F1',
          500: '#4F46E5',
          600: '#4338CA',
          700: '#3730A3',
          800: '#312E81',
          900: '#1E1B4B',
        },
        steel: '#6366F1',
        skysoft: '#00c6ff',
        cream: '#F5F3FF',
        sand: '#E0F2FE',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Prompt', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
