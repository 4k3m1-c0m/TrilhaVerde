/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: { 50: '#edf7f0', 100: '#d9eddf', 500: '#2f855a', 600: '#23734b', 700: '#174b35', 800: '#103b2a' }
      }
    },
  },
  plugins: [],
}
