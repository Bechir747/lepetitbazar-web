/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#732635',
        'bg-light': '#f8f6f6',
        'bg-dark': '#1e1416',
        'primary-hover': '#5a1c28',
      },
    },
  },
  plugins: [],
}
