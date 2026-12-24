/** @type {import('tailwindcss').Config} */
const config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        midnight: "#070B14",
        obsidian: "#120E0B",
        amberGlow: "#F4A261",
        softGold: "#E9C46A",
        holly: "#9E2A2B",
        parchment: "#FAF3E0",
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        hand: ["var(--font-caveat)", "cursive"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      keyframes: {
        breatheGlow: {
          "0%, 100%": { opacity: "0.62", transform: "scale(1)" },
          "50%": { opacity: "0.92", transform: "scale(1.08)" },
        },
        gentleBounce: {
          "0%, 100%": { transform: "translateY(0)", opacity: "0.7" },
          "50%": { transform: "translateY(6px)", opacity: "1" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0.35", transform: "scale(0.9)" },
          "50%": { opacity: "1", transform: "scale(1.15)" },
        },
        steamRise: {
          "0%": { transform: "translateY(0) scaleX(1)", opacity: "0" },
          "25%": { opacity: "0.38" },
          "70%": { opacity: "0.18" },
          "100%": { transform: "translateY(-36px) scaleX(1.3)", opacity: "0" },
        },
      },
      animation: {
        breatheGlow: "breatheGlow 4.6s ease-in-out infinite",
        gentleBounce: "gentleBounce 2.6s ease-in-out infinite",
        twinkle: "twinkle 3.2s ease-in-out infinite",
        steamRise: "steamRise 4.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
