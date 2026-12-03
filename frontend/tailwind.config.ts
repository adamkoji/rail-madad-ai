import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/app/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "'Inter'", "system-ui", "sans-serif"],
        serif: ["'Cormorant Garamond'", "Georgia", "serif"],
      },
      colors: {
        rail: {
          orange: "#FF5500",
          orangeHover: "#E04B00",
          surface: "#F4F5F7",
          canvas: "#FFFFFF",
          dark: "#0B0D13",
        },
      },
    },
  },
  plugins: [],
};

export default config;
