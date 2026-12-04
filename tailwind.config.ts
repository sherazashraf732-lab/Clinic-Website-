import type { Config } from "tailwindcss";

/**
 * Northfield Family Medicine — "Quiet Pulse" design tokens.
 * Tokens are mirrored as CSS variables in app/globals.css.
 * One accent only: amber. Everything else is bone, ink, pine, sage.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        /* Emerald Care — the public design system. Old Quiet Pulse tokens stay
           so the dashboard keeps working unchanged. */
        forest: {
          DEFAULT: "#0A241D",
          950: "#071A14",
          900: "#0F3A2E",
          800: "#123F33",
        },
        mint: {
          DEFAULT: "#5EE6A0",
          soft: "#86DCA5",
          glow: "rgba(94,230,160,0.45)",
        },
        cream: {
          DEFAULT: "#F5F1E8",
          deep: "#EDE7D9",
          ink: "#0E2A22",
        },
        bone: "#F5F1E8",
        paper: "#FBF8F0",
        panel: "#E9E3D5",
        ink: {
          DEFAULT: "#0E2A22",
          soft: "#29463C",
          mute: "#5E756B",
        },
        pine: {
          DEFAULT: "#0F3A2E",
          deep: "#0A241D",
          light: "#1A5A45",
        },
        sage: {
          DEFAULT: "#86A795",
          light: "#C3D6C8",
          dark: "#5E7D6C",
        },
        accent: {
          DEFAULT: "#5EE6A0",
          text: "#0A6B47",
          soft: "#D8F7E5",
        },
        open: "#2F7D5B",
      },
      fontFamily: {
        display: ["var(--font-serif)", "Georgia", "serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        "display-xl": [
          "clamp(3.4rem, 7.2vw, 7rem)",
          { lineHeight: "0.94", letterSpacing: "-0.02em" },
        ],
        mega: [
          "clamp(4rem, 10vw, 9rem)",
          { lineHeight: "0.88", letterSpacing: "-0.03em" },
        ],
        quote: [
          "clamp(2rem, 3.4vw, 3.1rem)",
          { lineHeight: "1.05", letterSpacing: "-0.015em" },
        ],
        "display-l": [
          "clamp(2.5rem, 5.4vw, 4.8rem)",
          { lineHeight: "0.95", letterSpacing: "-0.03em" },
        ],
        "display-m": [
          "clamp(2rem, 3.6vw, 3.2rem)",
          { lineHeight: "1.02", letterSpacing: "-0.025em" },
        ],
        heading: [
          "clamp(1.5rem, 2.2vw, 2.05rem)",
          { lineHeight: "1.12", letterSpacing: "-0.02em" },
        ],
        subheading: ["1.1875rem", { lineHeight: "1.4", letterSpacing: "-0.01em" }],
        "body-lg": ["1.125rem", { lineHeight: "1.65" }],
        body: ["1rem", { lineHeight: "1.68" }],
        small: ["0.875rem", { lineHeight: "1.55" }],
        micro: ["0.6875rem", { lineHeight: "1.3", letterSpacing: "0.14em" }],
      },
      spacing: {
        gutter: "clamp(1.25rem, 4vw, 4.5rem)",
        section: "clamp(4.5rem, 9vw, 9rem)",
        "section-sm": "clamp(3rem, 6vw, 6rem)",
      },
      borderRadius: {
        xs: "2px",
        sm: "4px",
        md: "8px",
        lg: "14px",
        xl: "24px",
        pill: "999px",
      },
      boxShadow: {
        glow: "0 0 12px rgba(94,230,160,0.55), 0 0 40px rgba(94,230,160,0.25)",
        "glow-soft": "0 0 30px rgba(94,230,160,0.18)",
        glass: "0 24px 80px -30px rgba(0,0,0,0.65)",
        soft: "0 1px 2px rgba(15,26,23,0.04), 0 12px 32px -18px rgba(15,26,23,0.28)",
        lift: "0 2px 6px rgba(15,26,23,0.05), 0 28px 60px -30px rgba(15,26,23,0.35)",
        hair: "inset 0 0 0 1px rgba(15,26,23,0.09)",
        "hair-light": "inset 0 0 0 1px rgba(244,243,236,0.14)",
      },
      maxWidth: {
        prose: "65ch",
        shell: "1440px",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        pulseDot: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.45", transform: "scale(0.8)" },
        },
        marquee: {
          from: { transform: "translate3d(0,0,0)" },
          to: { transform: "translate3d(-50%,0,0)" },
        },
        checkDraw: {
          from: { strokeDashoffset: "32" },
          to: { strokeDashoffset: "0" },
        },
        trace: {
          from: { strokeDashoffset: "1200" },
          to: { strokeDashoffset: "0" },
        },
      },
      animation: {
        "pulse-dot": "pulseDot 2.4s ease-in-out infinite",
        marquee: "marquee 40s linear infinite",
        "check-draw": "checkDraw 0.6s cubic-bezier(0.16,1,0.3,1) forwards",
        trace: "trace 1.8s cubic-bezier(0.16,1,0.3,1) forwards",
      },
    },
  },
  plugins: [],
};

export default config;
