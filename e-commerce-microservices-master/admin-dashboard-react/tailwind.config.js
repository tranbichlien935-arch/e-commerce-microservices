/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#6b2737', // Maroon
        accent: '#d4a574',  // Gold
        cream: '#faf8f5',   // Luxury White
        brown: '#2d1810',
      },
      fontFamily: {
        playfair: ['"Playfair Display"', 'serif'],
        garamond: ['"Cormorant Garamond"', 'serif'],
      },
    },
  },
  plugins: [],
}
