/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#e9ecf5",
        muted: "#8991a8",
        bg: "#0b0f19",
        panel: "#111726",
        panel2: "#141b2d",
        line: "#232c42",
        accent: "#5b7cfa",
        accent2: "#22c3a6",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        sans: ["Inter", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};