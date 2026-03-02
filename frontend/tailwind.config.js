/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class', // Enable dark mode by adding the 'dark' class to the HTML root
    theme: {
        extend: {
            colors: {
                darkBg: '#121212',
                darkCard: '#1E1E1E',
                darkBorder: '#333333',
                darkText: '#E0E0E0',
                brandAccent: '#8B5CF6' // A primary brand color (Violet/Purple)
            }
        },
    },
    plugins: [],
}
