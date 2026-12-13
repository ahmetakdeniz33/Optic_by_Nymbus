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
          bg: "#0F0F1A",
          surface: "#1A1A2E",
          "surface-2": "#252540",
          accent: "#E91E8C",
          "accent-hover": "#C2185B",
          border: "#2E2E4A",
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
