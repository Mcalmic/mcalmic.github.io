import type { Config } from "tailwindcss";

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      screens: {
        // Wide screen with a real mouse: where the project hover preview shows
        desk: { raw: '(min-width: 1024px) and (hover: hover) and (pointer: fine)' },
      },
      keyframes: {
        drift: {
          from: { transform: 'scale(1.02) translate(0, 0)' },
          to: { transform: 'scale(1.12) translate(-2%, -1%)' },
        },
        fadein: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        popout: {
          from: { opacity: '0', transform: 'scale(0.92)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        fadein: 'fadein 350ms ease-out',
        drift: 'drift 18s ease-in-out infinite alternate',
        popout: 'popout 180ms ease-out',
      },
      inset: {
        '100px': '100px',
      },
      colors: {
        background: "rgb(var(--background) / <alpha-value>)",
        foreground: "rgb(var(--foreground) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        border: "rgb(var(--border) / <alpha-value>)",
        accent: {
          DEFAULT: "rgb(var(--accent) / <alpha-value>)",
          strong: "rgb(var(--accent-strong) / <alpha-value>)",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
