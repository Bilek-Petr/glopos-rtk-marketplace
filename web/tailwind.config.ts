import type { Config } from "tailwindcss";

/* Design tokens follow the shadcn/ui naming so 21st.dev components work unchanged.
   Values come from docs/moodboard-notes.md: Glopos orange by default (light only, plus colour themes from 21st.dev, see src/themes.css), Public Sans,
   rounded corners, soft shadows. */
const color = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: color("background"),
        foreground: color("foreground"),
        card: { DEFAULT: color("card"), foreground: color("card-foreground") },
        popover: { DEFAULT: color("popover"), foreground: color("popover-foreground") },
        primary: { DEFAULT: color("primary"), foreground: color("primary-foreground") },
        secondary: { DEFAULT: color("secondary"), foreground: color("secondary-foreground") },
        muted: { DEFAULT: color("muted"), foreground: color("muted-foreground") },
        accent: { DEFAULT: color("accent"), foreground: color("accent-foreground") },
        destructive: { DEFAULT: color("destructive"), foreground: color("destructive-foreground") },
        border: color("border"),
        input: color("input"),
        ring: color("ring"),
        "accent-text": color("accent-text"),
        land: color("land"),
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 4px)",
        sm: "calc(var(--radius) - 8px)",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(19,24,24,0.04), 0 8px 24px rgba(19,24,24,0.06)",
        lifted: "0 2px 4px rgba(19,24,24,0.04), 0 24px 56px rgba(19,24,24,0.10)",
      },
      keyframes: {
        "slide-in-right": { from: { transform: "translateX(100%)", opacity: "0" }, to: { transform: "translateX(0)", opacity: "1" } },
        "slide-in-up": { from: { transform: "translateY(100%)", opacity: "0" }, to: { transform: "translateY(0)", opacity: "1" } },
      },
      animation: {
        "slide-in-right": "slide-in-right 260ms cubic-bezier(0.22, 1, 0.36, 1)",
        "slide-in-up": "slide-in-up 260ms cubic-bezier(0.22, 1, 0.36, 1)",
      },
      fontFamily: {
        sans: ['"Public Sans Variable"', "system-ui", "sans-serif"],
      },
      /* Confirmed type scale (px / weight): 56/300, 32/400, 20/500, 16/400, 14/400, 12/500 */
      fontSize: {
        display: ["3.5rem", { lineHeight: "1.05", letterSpacing: "-0.06em", fontWeight: "300" }],
        heading: ["2rem", { lineHeight: "1.2", letterSpacing: "-0.01em", fontWeight: "400" }],
        subheading: ["1.25rem", { lineHeight: "1.4", fontWeight: "500" }],
        body: ["1rem", { lineHeight: "1.6", fontWeight: "400" }],
        small: ["0.875rem", { lineHeight: "1.5", fontWeight: "400" }],
        caption: ["0.75rem", { lineHeight: "1.4", letterSpacing: "0.01em", fontWeight: "500" }],
      },
    },
  },
  plugins: [],
} satisfies Config;
