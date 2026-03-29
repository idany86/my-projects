/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Segoe UI', 'Arial', 'sans-serif'],
      },
      colors: {
        primary: '#1e40af',
        danger: '#dc2626',
        warning: '#d97706',
        success: '#16a34a',
      },
    },
  },
  plugins: [],
};
