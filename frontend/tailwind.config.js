/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        campus: {
          blue: "#2563eb",
          "blue-hover": "#1d4ed8",
          cyan: "#06b6d4",
          amber: "#f59e0b",
          slate: "#0f172a",
          canvas: "#f8fafc",
          surface: "#ffffff",
          subtle: "#f1f5f9",
          border: "#e2e8f0",
          "border-focus": "#cbd5e1",
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      }
    },
  },
  plugins: [],
}
