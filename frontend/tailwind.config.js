/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    screens: {
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
      '2xl': '1536px',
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
        'none': '0px',
        'xs': '4px',
        'sm': '6px',
        'md': '10px',
        'lg': '14px',
        'xl': '16px',
        '2xl': '20px',
        '3xl': '24px',
        'full': '9999px',
      },
      boxShadow: {
        'sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
        'lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
        'card': '0 0 0 1px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04)',
        'card-hover': '0 0 0 1px rgba(0, 0, 0, 0.14), 0 8px 16px -4px rgba(0, 0, 0, 0.08)',
        'inset-thin': '0px 0px 0px 1px rgba(0, 0, 0, 0.1) inset',
      },
      maxWidth: {
        container: '1140px',
      },
    },
  },
  plugins: [],
}
