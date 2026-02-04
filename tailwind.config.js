/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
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
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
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
        // Pixel theme colors
        pixel: {
          bg: '#1a1c2c',
          'bg-dark': '#0d0e15',
          card: '#252a3c',
          'card-border': '#3a4055',
          green: '#4ade80',
          cyan: '#22d3ee',
          orange: '#fb923c',
          pink: '#f472b6',
          blue: '#60a5fa',
          purple: '#c084fc',
          yellow: '#facc15',
          gray: '#9ca3af',
          text: '#e2e8f0',
          'text-muted': '#94a3b8',
        },
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'cursive'],
        'pixel-alt': ['VT323', 'monospace'],
      },
      borderRadius: {
        xl: "0",
        lg: "0",
        md: "0",
        sm: "0",
        xs: "0",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        'pixel': '-4px 0 0 0 #3a4055, 4px 0 0 0 #3a4055, 0 -4px 0 0 #3a4055, 0 4px 0 0 #3a4055',
        'pixel-thick': '-6px 0 0 0 #3a4055, 6px 0 0 0 #3a4055, 0 -6px 0 0 #3a4055, 0 6px 0 0 #3a4055',
        'pixel-green': '-4px 0 0 0 #22c55e, 4px 0 0 0 #22c55e, 0 -4px 0 0 #22c55e, 0 4px 0 0 #22c55e, 0 8px 0 0 #16a34a',
        'pixel-cyan': '-4px 0 0 0 #06b6d4, 4px 0 0 0 #06b6d4, 0 -4px 0 0 #06b6d4, 0 4px 0 0 #06b6d4, 0 8px 0 0 #0891b2',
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
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
        "pixel-blink": {
          "0%, 50%": { opacity: "1" },
          "51%, 100%": { opacity: "0" },
        },
        "pixel-float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "caret-blink": "caret-blink 1.25s ease-out infinite",
        "pixel-blink": "pixel-blink 1s steps(1) infinite",
        "pixel-float": "pixel-float 3s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
