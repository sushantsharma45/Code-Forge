import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: {
        "2xl": "1600px",
      },
    },
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        tech: ['Orbitron', 'monospace'],
        space: ['Space Mono', 'monospace'],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        editor: {
          DEFAULT: "hsl(var(--editor-bg))",
          gutter: "hsl(var(--editor-gutter))",
          line: "hsl(var(--editor-line-highlight))",
        },
        terminal: {
          green: "hsl(var(--terminal-green))",
          red: "hsl(var(--terminal-red))",
          yellow: "hsl(var(--terminal-yellow))",
          cyan: "hsl(var(--terminal-cyan))",
          blue: "hsl(var(--terminal-blue))",
          purple: "hsl(var(--terminal-purple))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        neon: {
          magenta: "hsl(300, 100%, 55%)",
          cyan: "hsl(180, 100%, 50%)",
          green: "hsl(120, 100%, 45%)",
          pink: "hsl(320, 100%, 55%)",
          purple: "hsl(280, 100%, 50%)",
          blue: "hsl(250, 100%, 60%)",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        "slide-in": {
          from: { transform: "translateY(10px)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" },
        },
        "glitch": {
          "0%": { transform: "translate(0)" },
          "20%": { transform: "translate(-2px, 2px)" },
          "40%": { transform: "translate(-2px, -2px)" },
          "60%": { transform: "translate(2px, 2px)" },
          "80%": { transform: "translate(2px, -2px)" },
          "100%": { transform: "translate(0)" },
        },
        "flicker": {
          "0%, 19%, 21%, 23%, 25%, 54%, 56%, 100%": { opacity: "1" },
          "20%, 24%, 55%": { opacity: "0.5" },
        },
        "neon-border": {
          "0%, 100%": { borderColor: "hsl(300, 100%, 55%)" },
          "50%": { borderColor: "hsl(180, 100%, 50%)" },
        },
        "scan": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "slide-in": "slide-in 0.2s ease-out",
        "glitch": "glitch 0.3s ease-in-out",
        "flicker": "flicker 0.15s infinite",
        "neon-border": "neon-border 2s ease-in-out infinite",
        "scan": "scan 3s linear infinite",
      },
      boxShadow: {
        "neon": "0 0 20px hsl(300, 100%, 55% / 0.5), 0 0 40px hsl(300, 100%, 55% / 0.25)",
        "neon-cyan": "0 0 20px hsl(180, 100%, 50% / 0.5), 0 0 40px hsl(180, 100%, 50% / 0.25)",
        "neon-green": "0 0 20px hsl(120, 100%, 45% / 0.5), 0 0 40px hsl(120, 100%, 45% / 0.25)",
        "glow": "0 0 30px currentColor / 0.5",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
