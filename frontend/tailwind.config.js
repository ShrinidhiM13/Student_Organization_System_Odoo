/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    screens: {
      'sm': '810px',
      'md': '1200px',
      'lg': '1440px',
    },
    extend: {
      colors: {
        // Uniqorn Design System extracted from ZIP reference
        'bg-canvas': '#ffffff',
        'text-primary': '#000000',
        'text-secondary': '#222222',
        'text-muted': '#555555',
        'accent': '#6ca2fc',
        'bg-surface': '#ffffff',
        'blue-dark': '#0000ee',
        'red-mid': '#ee5782',
        'yellow-light': '#ffc60a',
        'yellow-mid': '#d9ae11',
        'green-mid': '#74ad00',

        // Backward-compatible campus tokens mapped directly to extracted palette
        campus: {
          blue: "#6ca2fc",
          "blue-hover": "#4a8dfa",
          cyan: "#6ca2fc",
          amber: "#ffc60a",
          slate: "#000000",
          canvas: "#ffffff",
          surface: "#ffffff",
          subtle: "#fafafa",
          border: "#00000015",
          "border-focus": "#6ca2fc",
        }
      },
      fontFamily: {
        sans: ['Poppins', '"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        display: ['Poppins', '"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        'xs': '10px',
        'sm': '11px',
        'md': '12px',
        'lg': '24px',
        'xl': '87px',
        'full': '9999px',
      },
      boxShadow: {
        'sm': 'rgb(0, 0, 0) 0px 0px 0px 1px inset',
        'md': 'rgba(0, 0, 0, 0.08) 0px 2px 4px 0px',
        'lg': 'rgba(0, 0, 0, 0.12) 0px 4px 12px 0px',
        'inset-thin': '0px 0px 0px 1px rgba(0, 0, 0, 0.12) inset',
      },
      maxWidth: {
        container: '1140px',
      },
    },
  },
  plugins: [],
}
