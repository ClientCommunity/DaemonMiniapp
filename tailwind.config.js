/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        "surface-muted": "var(--surface-muted)",
        border: "var(--border)",
        text: "var(--text)",
        "text-muted": "var(--text-muted)",
        accent: "var(--accent)",
        positive: "var(--positive)",
        telebot: {
          bg: "#0B0F17",
          surface: "#121826",
          card: "#182032",
          "card-hover": "#1f293d",
          drawer: "#121826",
          border: "#232C3F",
          "border-active": "#6366F1",
          violet: "#6366F1",
          "violet-light": "#818CF8",
          "violet-dark": "#4F46E5",
          green: "#10B981",
          amber: "#f59e0b",
          rose: "#ef4444",
          muted: "#94A3B8",
        },
      },
      fontFamily: {
        display: [
          "Plus Jakarta Sans",
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "SF Mono",
          "Fira Code",
          "Consolas",
          "monospace",
        ],
      },
      boxShadow: {
        "violet-glow": "0 1px 2px rgba(0, 0, 0, 0.25), 0 4px 12px rgba(99, 102, 241, 0.16)",
        "violet-glow-sm": "0 1px 2px rgba(0, 0, 0, 0.2), 0 2px 6px rgba(99, 102, 241, 0.12)",
        "green-glow": "0 1px 2px rgba(0, 0, 0, 0.2), 0 3px 10px rgba(16, 185, 129, 0.14)",
        "amber-glow": "0 1px 2px rgba(0, 0, 0, 0.2), 0 3px 10px rgba(245, 158, 11, 0.14)",
      },
      keyframes: {
        "pulse-subtle": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
        "slide-up": {
          "0%": { transform: "translateY(100%)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "scale(0.98)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "pulse-subtle": "pulse-subtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "slide-up": "slide-up 0.25s ease-out forwards",
        "fade-in": "fade-in 0.2s ease-out forwards",
      },
    },
  },
  plugins: [],
}
