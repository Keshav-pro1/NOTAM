/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        aai: {
          red: "#C8102E",
          maroon: "#5C0F1E",
          deepMaroon: "#8E1B2E",
          rose: "#FBEEF0",
          accent: "#E11D48",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
