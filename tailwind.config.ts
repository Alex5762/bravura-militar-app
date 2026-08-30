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
        background: "var(--background)",
        foreground: "var(--foreground)",
        bravura: {
          gold: "#C59B27",
          "gold-light": "#DFC15D",
          olive: "#4B5320",
          navy: "#0A192F",
          canvas: "#0B0F17",
          card: "#111827",
          border: "#1F2937",
        }
      },
    },
  },
  plugins: [],
};
export default config;
