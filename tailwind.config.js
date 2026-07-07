/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "system-ui",
          "-apple-system",
          '"Segoe UI"',
          "Roboto",
          '"Helvetica Neue"',
          "Arial",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          '"SF Mono"',
          '"JetBrains Mono"',
          '"IBM Plex Mono"',
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      // Layered, low-alpha elevation. Light-theme values; dark overrides live in index.css.
      boxShadow: {
        xs: "0 1px 2px rgba(15,23,42,0.05)",
        card: "0 1px 2px rgba(15,23,42,0.04), 0 2px 8px rgba(15,23,42,0.05)",
        "card-hover":
          "0 10px 24px -6px rgba(15,23,42,0.12), 0 4px 10px -4px rgba(15,23,42,0.08)",
        elevated:
          "0 24px 48px -14px rgba(15,23,42,0.20), 0 8px 18px -8px rgba(15,23,42,0.10)",
        seg: "0 1px 2px rgba(15,23,42,0.06), 0 1px 1px rgba(15,23,42,0.04)",
      },
      keyframes: {
        fade: {
          "0%": { opacity: 0, transform: "translateY(6px)" },
          "100%": { opacity: 1, transform: "none" },
        },
        flash: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(16,185,129,0)" },
          "30%": { boxShadow: "0 0 0 4px rgba(16,185,129,0.35)" },
        },
        livepulse: {
          "0%, 100%": { opacity: 1, transform: "scale(1)" },
          "50%": { opacity: 0.55, transform: "scale(0.82)" },
        },
      },
      animation: {
        fade: "fade .3s cubic-bezier(0.16,1,0.3,1)",
        flash: "flash 1.1s ease",
        livepulse: "livepulse 1.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
