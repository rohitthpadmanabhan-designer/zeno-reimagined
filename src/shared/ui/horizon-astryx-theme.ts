import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

/**
 * Horizon look for the Astryx spike. Extends the neutral theme and reseats
 * accent, surfaces, and type on the existing GNW tokens. Solid actions keep
 * white labels through `--color-on-accent`.
 */
export const horizonTheme = defineTheme({
  name: "horizon",
  extends: neutralTheme,
  typography: {
    body: { family: "IBM Plex Sans", fallbacks: "sans-serif" },
    heading: { family: "IBM Plex Sans", fallbacks: "sans-serif" },
    code: { family: "IBM Plex Mono", fallbacks: "monospace" },
  },
  tokens: {
    "--color-accent": ["#0041B1", "#3361C0"],
    "--color-on-accent": ["#FFFFFF", "#FFFFFF"],
    "--color-text-accent": ["#0041B1", "#AFBFE6"],
    "--color-background-body": ["#F4F5F7", "#13171A"],
    "--color-background-surface": ["#FFFFFF", "#212629"],
    "--color-background-card": ["#FFFFFF", "#212629"],
    "--color-background-popover": ["#FFFFFF", "#282D33"],
    "--color-background-muted": ["#E1E2E6", "#282D33"],
    "--color-text-primary": ["#13171A", "#F4F5F7"],
    "--color-text-secondary": ["#656E7B", "#B2B7BD"],
    "--color-border": ["#E1E2E6", "#394048"],
    "--color-border-emphasized": ["#B2B7BD", "#656E7B"],
    "--radius-container": "8px",
    "--radius-element": "6px",
  },
});
