import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
    content: [
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                // Token DESIGN.md (tema terang)
                brand: {
                    DEFAULT: "#8E2F52",
                    dark: "#74233F",
                },
                gold: "#B8893F",
                wa: {
                    DEFAULT: "#15803D",
                    dark: "#0F642F",
                },
                ink: "#1B1A1A",
                subtle: "#6A6A6A",
                line: "#E6D3CE",
                surface: "#F7EAE7",
                ivory: "#FBF1EF",
                // Token shadcn (dipakai komponen ui)
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                card: {
                    DEFAULT: "hsl(var(--card))",
                    foreground: "hsl(var(--card-foreground))",
                },
                popover: {
                    DEFAULT: "hsl(var(--popover))",
                    foreground: "hsl(var(--popover-foreground))",
                },
                primary: {
                    DEFAULT: "hsl(var(--primary))",
                    foreground: "hsl(var(--primary-foreground))",
                },
                secondary: {
                    DEFAULT: "hsl(var(--secondary))",
                    foreground: "hsl(var(--secondary-foreground))",
                },
                muted: {
                    DEFAULT: "hsl(var(--muted))",
                    foreground: "hsl(var(--muted-foreground))",
                },
                accent: {
                    DEFAULT: "hsl(var(--accent))",
                    foreground: "hsl(var(--accent-foreground))",
                },
                destructive: {
                    DEFAULT: "hsl(var(--destructive))",
                    foreground: "hsl(var(--destructive-foreground))",
                },
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
            },
            borderRadius: {
                btn: "8px",
                card: "14px",
                chip: "9999px",
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
            },
            fontFamily: {
                sans: ["var(--font-manrope)", "ui-sans-serif", "system-ui", "sans-serif"],
                display: ["var(--font-bodoni)", "Georgia", "serif"],
            },
            transitionTimingFunction: {
                // Satu kurva ease-out untuk seluruh situs (DESIGN.md)
                DEFAULT: "cubic-bezier(0.23, 1, 0.32, 1)",
            },
            maxWidth: {
                page: "1200px",
            },
            spacing: {
                13: "3.25rem",
                15: "3.75rem",
                18: "4.5rem",
            },
            boxShadow: {
                card: "0 1px 2px rgba(27, 26, 26, 0.06)",
                lift: "0 12px 32px rgba(27, 26, 26, 0.12)",
                float: "0 16px 40px rgba(27, 26, 26, 0.16)",
                brand: "0 10px 24px rgba(142, 47, 82, 0.22)",
            },
            keyframes: {
                "fade-in-up": {
                    "0%": { opacity: "0", transform: "translateY(20px)" },
                    "100%": { opacity: "1", transform: "translateY(0)" },
                },
                "slow-zoom": {
                    "0%": { transform: "scale(1.02)" },
                    "100%": { transform: "scale(1.14)" },
                },
                float: {
                    "0%, 100%": { transform: "translateY(0)" },
                    "50%": { transform: "translateY(-10px)" },
                },
                marquee: {
                    "0%": { transform: "translateX(0)" },
                    "100%": { transform: "translateX(-50%)" },
                },
                "petal-fall": {
                    "0%": { transform: "translateY(-10%) rotate(0deg)", opacity: "0" },
                    "10%": { opacity: "0.5" },
                    "100%": { transform: "translateY(110vh) rotate(320deg)", opacity: "0" },
                },
                shimmer: {
                    "0%": { backgroundPosition: "-200% 0" },
                    "100%": { backgroundPosition: "200% 0" },
                },
                "pulse-soft": {
                    "0%, 100%": { opacity: "1" },
                    "50%": { opacity: "0.55" },
                },
            },
            animation: {
                "fade-in-up": "fade-in-up 0.7s ease-out forwards",
                "slow-zoom": "slow-zoom 18s ease-in-out infinite alternate",
                float: "float 3.5s ease-in-out infinite",
                marquee: "marquee 38s linear infinite",
                "petal-fall": "petal-fall 14s linear infinite",
                shimmer: "shimmer 1.6s linear infinite",
                "pulse-soft": "pulse-soft 2s ease-in-out infinite",
            },
        },
    },
    plugins: [tailwindcssAnimate],
};

export default config;