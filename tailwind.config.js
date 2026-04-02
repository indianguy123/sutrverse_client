/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0F0E0D',
        foreground: '#F5F3EF',
        card: {
          DEFAULT: '#1A1918',
          foreground: '#F5F3EF',
        },
        primary: {
          DEFAULT: '#C9837A',
          foreground: '#0F0E0D',
          hover: '#D4968E',
        },
        secondary: {
          DEFAULT: '#2A2827',
          foreground: '#F5F3EF',
          hover: '#3A3836',
        },
        muted: {
          DEFAULT: '#1E1D1C',
          foreground: '#8A8785',
        },
        accent: {
          DEFAULT: '#D4965A',
          foreground: '#0F0E0D',
        },
        destructive: {
          DEFAULT: '#E54D4D',
          foreground: '#F5F3EF',
        },
        success: {
          DEFAULT: '#4ADE80',
          foreground: '#0F0E0D',
        },
        border: '#2A2827',
        input: '#2A2827',
        ring: '#C9837A',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      borderRadius: {
        lg: '12px',
        md: '8px',
        sm: '6px',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'slide-in-bottom': {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out',
        'slide-in-right': 'slide-in-right 0.3s ease-out',
        'slide-in-bottom': 'slide-in-bottom 0.3s ease-out',
        shimmer: 'shimmer 2s linear infinite',
      },
    },
  },
  plugins: [],
}
