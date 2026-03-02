import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Soft medical blue (replacing purple)
        primary: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
        },
        // Sidebar: solid vibrant blue, active darker
        brand: {
          DEFAULT: "#2563eb",
          dark: "#1d4ed8",
          active: "#1e40af",
        },
        success: {
          DEFAULT: "#22c55e",
          light: "#dcfce7",
          dark: "#15803d",
        },
        delay: {
          DEFAULT: "#dc2626",
          light: "#fee2e2",
          muted: "#b91c1c",
        },
        surface: {
          DEFAULT: "#f3f4f6",
          elevated: "#ffffff",
          muted: "#f9fafb",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "monospace"],
      },
      boxShadow: {
        "card-soft":
          "0 1px 3px 0 rgba(0,0,0,0.06), 0 1px 2px -1px rgba(0,0,0,0.04)",
        "card-float":
          "0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -2px rgba(0,0,0,0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
