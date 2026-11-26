/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      colors: {
        ink: '#20272e',
        muted: '#78818a',
        cold: '#4f9bd9',
        forecast: '#8873c7',
        presence: '#d99c36',
      },
    },
  },
  plugins: [],
}