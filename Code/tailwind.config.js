/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
      "./app/**/*.{js,ts,jsx,tsx,mdx}",
      "./pages/**/*.{js,ts,jsx,tsx,mdx}",
      "./pages/*.{js,ts,jsx,tsx,mdx}",
      "./components/**/*.{js,ts,jsx,tsx,mdx}",
      "./src/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
      extend: {
        backgroundImage: {
          'gradient-radial': 'radiant-gradient(var(--tw-gradient-stops))',
          'gradient-conic':
            'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        },
        colors: {
        discord: '#5865F2', // Default Discord blue
        darkdiscord: '#4752C4',
        darkgrey: '#2C2F33', // Dark grey for backgrounds
        lightergrey: '#36393F', // Lighter grey for containers
        textgrey: '#DCDDDE', // Light grey for text
        accent: '#7289DA', // Lighter blue accent color
        },
      },
    },
    plugins: [],
  }