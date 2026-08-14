import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./types/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#F2F2F2",
        mist: "#BFBFBF",
        ash: "#8C8C8C",
        stone: "#595959",
        ink: "#262626",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-cormorant)", "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 24px 80px rgba(38, 38, 38, 0.08)",
        lift: "0 18px 50px rgba(38, 38, 38, 0.12)",
        hairline: "0 0 0 1px rgba(38, 38, 38, 0.06)",
      },
      borderRadius: {
        luxe: "2rem",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        softPulse: {
          "0%, 100%": { opacity: "0.45" },
          "50%": { opacity: "0.85" },
        },
      },
      animation: {
        fadeIn: "fadeIn 800ms ease forwards",
        float: "float 8s ease-in-out infinite",
        softPulse: "softPulse 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
