/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {},
  },
  safelist: [
    'bg-indigo-100', 'bg-green-100', 'bg-amber-100', 'bg-purple-100', 'bg-red-100', 'bg-blue-100', 'bg-gray-100',
    'text-indigo-600', 'text-green-600', 'text-amber-600', 'text-purple-600', 'text-red-600', 'text-blue-600',
    'bg-indigo-500', 'bg-green-500', 'bg-amber-500', 'bg-purple-500', 'bg-red-500', 'bg-blue-500',
    'bg-indigo-50', 'bg-green-50', 'bg-amber-50', 'bg-purple-50', 'bg-red-50', 'bg-blue-50',
  ],
  plugins: [],
};
