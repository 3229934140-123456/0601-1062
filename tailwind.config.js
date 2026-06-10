/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1rem",
    },
    extend: {
      colors: {
        ocean: {
          50: "#f0f5fa",
          100: "#dde8f2",
          200: "#b5cde4",
          300: "#84abd0",
          400: "#4f84b8",
          500: "#2e649c",
          600: "#1f4e81",
          700: "#1a3f68",
          800: "#0A2540",
          900: "#071a2d",
          950: "#04101d",
        },
        amber: {
          50: "#fffbeb",
          100: "#fef3c7",
          500: "#F59E0B",
          600: "#d97706",
        },
        sea: {
          500: "#10B981",
          600: "#059669",
        },
        danger: {
          500: "#EF4444",
          600: "#dc2626",
        },
      },
      fontFamily: {
        sans: [
          "Source Han Sans CN",
          "Noto Sans SC",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
        mono: ["JetBrains Mono", "SF Mono", "Menlo", "Consolas", "monospace"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(10, 37, 64, 0.08), 0 1px 2px rgba(10, 37, 64, 0.04)",
        "card-hover": "0 4px 12px rgba(10, 37, 64, 0.12), 0 2px 4px rgba(10, 37, 64, 0.06)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};
