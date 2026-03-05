/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,jsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: "#2596be",
                primaryDark: "#1f7fa3",
                primaryLight: "#e8f4fb",
            },
        },
    },
    plugins: [],
};
