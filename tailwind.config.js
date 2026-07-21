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
          50: '#F9FAF7',
          100: '#F3E3D0', // Cream / Warm Linen
          200: '#D2C4B4', // Sand / Taupe
          300: '#AACDDC', // Sky Blue
          400: '#81A6C6', // Steel Blue (Primary Accent)
          500: '#648BAF',
          600: '#4B7196',
          700: '#385878',
          800: '#284059',
          900: '#1B2C3F',
        },
        steel: '#81A6C6',
        skysoft: '#AACDDC',
        cream: '#F3E3D0',
        sand: '#D2C4B4',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Prompt', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
