/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f1f5ff',
          100: '#dce6ff',
          200: '#baccff',
          300: '#90a7ff',
          400: '#6680ff',
          500: '#3c59f9',
          600: '#2240d6',
          700: '#1a32aa',
          800: '#162a85',
          900: '#15256d'
        }
      }
    }
  },
  plugins: []
};
