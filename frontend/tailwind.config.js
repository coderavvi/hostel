module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#2563eb', // Tailwind blue-600
        success: '#10B981', // Tailwind green-500
        warning: '#F59E0B', // Tailwind amber-500
        danger: '#EF4444', // Tailwind red-500
      },
    },
  },
  plugins: [],
};
