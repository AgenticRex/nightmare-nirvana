import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      colors: {
        "site-bg": "#0a0a0a",
        "site-surface": "#111111",
        "site-border": "#222222",
        "site-text": "#e8e8e8",
        "site-muted": "#666666",
        "site-accent": "#7c3aed",
        "site-accent-blue": "#2563eb",
      },
    },
  },
  plugins: [],
};
export default config;
