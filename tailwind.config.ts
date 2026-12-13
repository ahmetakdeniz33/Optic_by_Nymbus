import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: "#07072F",
          surface: "#0E0E3D",
          "surface-2": "#16164A",
          accent: "#F20D65",
          "accent-hover": "#A80050",
          "accent-2": "#FF174F",
          highlight: "#FF91A9",
          border: "#1E1E5A",
          "text-primary": "#FFFFFF",
          "text-secondary": "#94A3B8",
        },
        status: {
          settled: "#10B981",
          "settled-bg": "#064E3B",
          pending: "#F59E0B",
          "pending-bg": "#78350F",
          failed: "#EF4444",
          "failed-bg": "#7F1D1D",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
