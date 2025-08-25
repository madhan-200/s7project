// tailwind.config.js
const defaultTheme = require('tailwindcss/defaultTheme')

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', ...defaultTheme.fontFamily.sans],
      },
      colors: {
        background: 'hsl(222, 47%, 11%)', // Dark blue-gray
        foreground: 'hsl(210, 40%, 98%)', // Almost white
        card: 'hsl(222, 47%, 14%)',
        'card-foreground': 'hsl(210, 40%, 96%)',
        popover: 'hsl(222, 47%, 11%)',
        'popover-foreground': 'hsl(210, 40%, 98%)',
        primary: 'hsl(262, 83%, 63%)', // Vibrant violet
        'primary-foreground': 'hsl(210, 40%, 98%)',
        secondary: 'hsl(217, 33%, 17%)',
        'secondary-foreground': 'hsl(210, 40%, 98%)',
        muted: 'hsl(217, 33%, 25%)',
        'muted-foreground': 'hsl(215, 20%, 65%)',
        accent: 'hsl(217, 33%, 17%)',
        'accent-foreground': 'hsl(210, 40%, 98%)',
        destructive: 'hsl(0, 63%, 31%)',
        'destructive-foreground': 'hsl(210, 40%, 98%)',
        border: 'hsl(217, 33%, 20%)',
        input: 'hsl(217, 33%, 22%)',
        ring: 'hsl(262, 83%, 63%)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: 0 },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: 0 },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    }
  },
  plugins: [],
};
