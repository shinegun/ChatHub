/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
        colors: {
            primary: "#60A5FA", // Blue-400 (softer blue that matches grey-800 better)
            "primary-alt": "#0A84FF", // macOS blue (existing)
            "background-light": "#F3F4F6", // Gray-100 (from settings UI)
            "background-dark": "#111827", // Gray-900 (from settings UI)
            "background-dark-alt": "#1d1d1f", // Near-black (existing)
            "surface-light": "#FFFFFF",
            "surface-dark": "#2c2c2e",
            "bubble-user-light": "#dcecfb",
            "bubble-user-dark": "#0A84FF",
            "bubble-ai-light": "#f0f0f0",
            "bubble-ai-dark": "#3a3a3c",
            "border-light": "#e5e5e5",
            "border-dark": "#38383a",
            "sidebar-dark": "rgba(44, 44, 46, 0.4)",
            "header-dark": "rgba(44, 44, 46, 0.5)"
        },
        fontFamily: {
            sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
            display: ["Inter", "-apple-system", "BlinkMacSystemFont", "sans-serif"]
        },
        borderRadius: {
            DEFAULT: "0.5rem", // 8px (from settings UI)
            md: "0.375rem", // 6px
            lg: "0.5rem", // 8px
            xl: "0.75rem", // 12px
            "2xl": "1rem", // 16px
            "3xl": "1.5rem", // 24px
            full: "9999px"
        },
        boxShadow: {
            'subtle': '0 1px 2px 0 rgb(0 0 0 / 0.03)',
            'subtle-dark': '0 1px 2px 0 rgb(0 0 0 / 0.15)',
            'float': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
            'float-lg': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
            'float-xl': '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
            'float-soft': '0 8px 32px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.05)'
        }
    }
  },
  plugins: [],
}
