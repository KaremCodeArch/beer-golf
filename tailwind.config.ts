import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        stout: "#110A04",
        "stout-mid": "#1E1208",
        "stout-light": "#2B1A0C",
        foam: "#F0E0C4",
        gold: "#C4882A",
        "gold-bright": "#E0A83A",
        green: "#2C4A30",
        "green-bright": "#4A7A50",
        copper: "#A0521A",
        "red-dark": "#7A1A1A",
      },
      fontFamily: {
        display: ["var(--font-playfair)", "Georgia", "serif"],
        body: ["var(--font-lora)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;
