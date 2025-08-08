/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Tajawal", "sans-serif"],
      },
      colors: {
        primary: "var(--c-primary)",
        success: "var(--c-success)",
        danger: "var(--c-danger)",
        warning: "var(--c-warning)",
        "dark-bg": "var(--c-bg)",
        "dark-card": "var(--c-card)",
        "dark-text": "var(--c-text)",
        "light-bg": "var(--c-bg)",
        "light-card": "var(--c-card)",
        "light-text": "var(--c-text)",
        border: "var(--c-border)",
      },
      animation: {
        "spin-slow": "spin 3s linear infinite",
        "fade-in-down": "fadeInDown 0.3s ease-out",
      },
      keyframes: {
        spin: {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        fadeInDown: {
          "0%": {
            opacity: "0",
            transform: "translateY(-0.625rem)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
      },
    },
  },
  plugins: [],
};
