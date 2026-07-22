/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        aai: {
          blue: "#2563EB",
          sky: "#0284C7",
          navy: "#0F172A",
          deepBlue: "#1E3A8A",
          ice: "#F0F9FF",
          accent: "#0EA5E9",
          // Fallbacks mapped to blue tones
          red: "#2563EB",
          maroon: "#0F172A",
          deepMaroon: "#1E3A8A",
          rose: "#F0F9FF",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
