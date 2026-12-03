/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        brand: {
          purple: '#635BFF',
          'purple-hover': '#5249F5',
          blue: '#3867E8',
          navy: '#172033',
          slate: '#64748B',
          bg: '#F8FAFC',
          border: '#E5E7EB',
        },
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(23, 32, 51, 0.05), 0 1px 2px -1px rgba(23, 32, 51, 0.04)',
        elevated: '0 10px 25px -5px rgba(23, 32, 51, 0.08), 0 8px 10px -6px rgba(23, 32, 51, 0.04)',
      },
    },
  },
  plugins: [],
};
