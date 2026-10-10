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
          navy: "#102B4C",
          canvas: "#EAF4FF",
          sidebar: "#F4F9FF",
          dark: "#0F172A",
          charcoal: "#121824",
          chartreuse: "#D8F36A", // Primary vibrant accent
          coral: "#FF786B", // Secondary coral accent
          lavender: "#8060E8",
          lavenderSoft: "#F3EEFF",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        "card-soft": "0 2px 10px -2px rgba(16, 43, 76, 0.05), 0 1px 3px 0 rgba(16, 43, 76, 0.03)",
        "card-hover": "0 12px 28px -6px rgba(16, 43, 76, 0.09), 0 4px 10px -2px rgba(16, 43, 76, 0.04)",
        "modal": "0 24px 48px -12px rgba(16, 43, 76, 0.18), 0 8px 16px -4px rgba(16, 43, 76, 0.08)",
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
