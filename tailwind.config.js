/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './client/src/**/*.{js,ts,jsx,tsx,mdx}', // Keep old paths during migration
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}

