/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "Inter", "system-ui", "sans-serif"],
      },
      colors: {
        navy: {
          950: "#060a14",
          900: "#0b1120",
          850: "#10172a",
          800: "#141d35",
          700: "#1d2948",
          600: "#28365c",
        },
        brand: {
          400: "#a78bfa",
          500: "#8b5cf6",
          600: "#7c3aed",
          700: "#6d28d9",
        },
      },
      boxShadow: {
        glow: "0 0 24px -4px rgba(124, 58, 237, 0.35)",
      },
    },
  },
  plugins: [],
};
