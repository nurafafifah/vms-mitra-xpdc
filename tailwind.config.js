/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        xpdc: {
          light: '#4ECFE2',   // Biru muda
          primary: '#0D69BF', // Biru utama logo
          dark: '#04498A',    // Biru gelap
          gray: '#333333',    // Abu-abu gelap teks
          black: '#000000',   // Hitam
        }
      },
      fontFamily: {
        // Oxanium adalah font resmi dari Guideline XPDC
        oxanium: ['Oxanium-Regular', 'sans-serif'], 
        oxaniumBold: ['Oxanium-Bold', 'sans-serif'],
      }
    },
  },
  plugins: [],
}