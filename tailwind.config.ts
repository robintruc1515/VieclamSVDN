import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: "#F8FAFC",
          primary: "#0D47A1",
          primaryMid: "#1565C0",
          primaryLight: "#EFF6FF",
          footer: "#0A3A82",
          accent: "#F58220",
          accentHover: "#EA580C",
          verified: "#16A34A",
          border: "#E2E8F0",
        },
      },
      boxShadow: {
        card: "0 2px 10px rgba(15, 23, 42, 0.05)",
        heroSearch: "0 12px 32px -4px rgba(10, 58, 130, 0.22)",
      },
    },
  },
  plugins: [],
};

export default config;
