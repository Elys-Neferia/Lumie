/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "background": "rgb(var(--lumie-bg) / <alpha-value>)",
        "on-background": "rgb(var(--lumie-on-surface) / <alpha-value>)",
        "surface": "rgb(var(--lumie-surface) / <alpha-value>)",
        "surface-dim": "rgb(var(--lumie-bg) / <alpha-value>)",
        "surface-bright": "rgb(var(--lumie-surface-bright) / <alpha-value>)",
        "surface-variant": "rgb(var(--lumie-surface-high) / <alpha-value>)",
        "surface-container": "rgb(var(--lumie-surface-container) / <alpha-value>)",
        "surface-container-low": "rgb(var(--lumie-surface-low) / <alpha-value>)",
        "surface-container-high": "rgb(var(--lumie-surface-high) / <alpha-value>)",
        "surface-container-highest": "rgb(var(--lumie-surface-bright) / <alpha-value>)",
        "on-surface": "rgb(var(--lumie-on-surface) / <alpha-value>)",
        "on-surface-variant": "rgb(var(--lumie-on-surface-variant) / <alpha-value>)",
        "primary": "rgb(var(--lumie-primary) / <alpha-value>)",
        "primary-fixed-dim": "rgb(var(--lumie-primary) / <alpha-value>)",
        "on-primary": "rgb(var(--lumie-on-primary) / <alpha-value>)",
        "secondary": "rgb(var(--lumie-secondary) / <alpha-value>)",
        "on-secondary": "rgb(var(--lumie-on-primary) / <alpha-value>)",
        "secondary-container": "rgb(var(--lumie-secondary-container) / <alpha-value>)",
        "on-secondary-container": "rgb(var(--lumie-on-secondary-container) / <alpha-value>)",
        "secondary-fixed": "rgb(var(--lumie-secondary-fixed) / <alpha-value>)",
        "tertiary": "rgb(var(--lumie-tertiary) / <alpha-value>)",
        "on-tertiary": "rgb(var(--lumie-on-tertiary) / <alpha-value>)",
        "outline": "rgb(var(--lumie-outline) / <alpha-value>)",
        "outline-variant": "rgb(var(--lumie-outline-variant) / <alpha-value>)",
        "error": "rgb(var(--lumie-error) / <alpha-value>)",
        "on-error": "rgb(var(--lumie-on-error) / <alpha-value>)",
        "error-container": "rgb(var(--lumie-error-container) / <alpha-value>)",
        "on-error-container": "rgb(var(--lumie-on-error-container) / <alpha-value>)",
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "full": "9999px"
      },
      spacing: {
        "gutter": "24px",
        "margin-mobile": "16px",
        "container-max": "1280px",
        "unit": "4px",
        "margin-desktop": "64px"
      },
      fontFamily: {
        "label-caps": ["JetBrains Mono", "monospace"],
        "body-md": ["Inter", "sans-serif"],
        "body-sm": ["Inter", "sans-serif"],
        "headline-lg-mobile": ["Manrope", "sans-serif"],
        "headline-lg": ["Manrope", "sans-serif"],
        "display-lg": ["Manrope", "sans-serif"],
        "reading-body-mobile": ["Merriweather", "serif"],
        "headline-md": ["Manrope", "sans-serif"],
        "reading-body": ["Merriweather", "serif"],
        "headline-sm": ["Manrope", "sans-serif"],
        "ui-medium": ["Inter", "sans-serif"],
        "ui-small": ["Inter", "sans-serif"]
      },
      fontSize: {
        "label-caps": ["12px", { lineHeight: "1", letterSpacing: "0.1em", fontWeight: "500" }],
        "body-md": ["16px", { lineHeight: "1.6", letterSpacing: "0.01em", fontWeight: "400" }],
        "body-sm": ["14px", { lineHeight: "1.5", fontWeight: "400" }],
        "headline-lg-mobile": ["24px", { lineHeight: "1.2", fontWeight: "600" }],
        "headline-lg": ["32px", { lineHeight: "1.2", letterSpacing: "-0.01em", fontWeight: "600" }],
        "display-lg": ["48px", { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "700" }],
        "reading-body-mobile": ["16px", { lineHeight: "28px", fontWeight: "400" }],
        "headline-md": ["32px", { lineHeight: "40px", fontWeight: "600" }],
        "reading-body": ["18px", { lineHeight: "32px", fontWeight: "400" }],
        "headline-sm": ["24px", { lineHeight: "32px", fontWeight: "600" }],
        "ui-medium": ["16px", { lineHeight: "24px", fontWeight: "500" }],
        "ui-small": ["14px", { lineHeight: "20px", fontWeight: "400" }]
      }
    },
  },
  plugins: [],
}