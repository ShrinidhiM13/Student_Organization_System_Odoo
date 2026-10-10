import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#F0F7FF",
          100: "#E0EFFF",
          200: "#BAE0FD",
          300: "#7DCBFF", // Sky blue accent
          400: "#38A4F4",
          500: "#0879E8", // Primary brand blue
          600: "#025EC4",
          700: "#044B9E",
          800: "#094182",
          900: "#102B4C", // Deep Navy
          primary: "#0879E8",
          navy: "#102B4C",
          canvas: "#EAF4FF",
          sidebar: "#F4F9FF",
          dark: "#0F172A",
          charcoal: "#121824",
          amber: "#FFB800",
          amberLight: "#FFF8E7",
          chartreuse: "#D8F36A",
          coral: "#FF786B",
          lavender: "#8060E8",
          lavenderSoft: "#F3EEFF",
        },
        canvasBg: "#EAF4FF",
        sidebarBg: "#F4F9FF",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        "card-soft": "0 4px 20px -2px rgba(16, 24, 40, 0.06)",
        "card-elevated": "0 20px 50px -12px rgba(16, 43, 76, 0.12), 0 0 1px 1px rgba(16, 43, 76, 0.05)",
        "card-hover": "0 12px 28px -6px rgba(16, 43, 76, 0.09), 0 4px 10px -2px rgba(16, 43, 76, 0.04)",
        "modal": "0 24px 48px -12px rgba(16, 43, 76, 0.18), 0 8px 16px -4px rgba(16, 43, 76, 0.08)",
        "poster": "0 10px 25px -5px rgba(8, 121, 232, 0.12), 0 8px 10px -6px rgba(0, 0, 0, 0.06)",
        "pill-glow": "0 0 14px 2px rgba(124, 58, 237, 0.18)",
        "role-active": "0 2px 8px rgba(8, 121, 232, 0.15)",
        "accent-glow": "0 0 20px -3px rgba(216, 243, 106, 0.35)",
        "blue-glow": "0 0 20px -3px rgba(8, 121, 232, 0.25)",
      },
      borderRadius: {
        "xl": "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
    },
  },
  plugins: [],
};

export default config;
