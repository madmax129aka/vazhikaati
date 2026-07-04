/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        'vk-blue': '#1B4F72',
        'vk-blue-dark': '#123650',
        risk: {
          critical: '#DC2626',
          high: '#F97316',
          moderate: '#FBBF24',
          low: '#16A34A',
        },
      },
      fontFamily: {
        tamil: ['Noto Sans Tamil', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
