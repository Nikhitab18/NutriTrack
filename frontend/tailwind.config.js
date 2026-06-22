/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#10B981", // Emerald 500
        secondary: "#047857", // Emerald 700
        dark: "#1F2937", // Gray 800
        light: "#F3F4F6", // Gray 100
      }
    },
  },
  plugins: [],
}
