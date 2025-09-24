/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        spotify: {
          green: '#1DB954',
          black: '#191414',
          darkgray: '#282828',
          lightgray: '#B3B3B3',
        }
      },
      fontFamily: {
        spotify: ['Circular Std', 'system-ui', 'sans-serif']
      }
    },
  },
  plugins: [],
}