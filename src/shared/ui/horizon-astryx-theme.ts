import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

/**
 * Horizon theme for the Astryx spike, mapped from the Paper brand system.
 *
 * Canopy is the brand fill. It is too light for white labels or small text on
 * paper, so solid actions use ink labels and links use forest. Alert and water
 * stay data colors. Dark values reuse the same hues on ink surfaces; the brand
 * guidelines themselves are light.
 */
export const horizonTheme = defineTheme({
  name: "horizon",
  extends: neutralTheme,
  typography: {
    body: {
      family: "IBM Plex Sans",
      fallbacks: "sans-serif",
      weight: "normal",
    },
    heading: {
      family: "IBM Plex Sans",
      fallbacks: "sans-serif",
      weight: "normal",
    },
    code: { family: "IBM Plex Mono", fallbacks: "monospace" },
  },
  tokens: {
    "--color-accent": ["#97BE32", "#97BE32"],
    "--color-accent-muted": ["#FFFEE2", "#42442C"],
    "--color-on-accent": ["#333333", "#333333"],
    "--color-text-accent": ["#658022", "#97BE32"],
    "--color-icon-accent": ["#658022", "#97BE32"],
    "--color-background-body": ["#F7F7F7", "#333333"],
    "--color-background-surface": ["#FFFFFF", "#333333"],
    "--color-background-card": ["#FFFFFF", "#333333"],
    "--color-background-popover": ["#FFFFFF", "#333333"],
    "--color-background-muted": ["#F7F7F7", "#555555"],
    "--color-background-inverted": ["#333333", "#FFFFFF"],
    "--color-text-primary": ["#333333", "#FFFFFF"],
    "--color-text-secondary": ["#555555", "#E5E5DF"],
    "--color-text-disabled": ["#AAAAAA", "#AAAAAA"],
    "--color-icon-primary": ["#333333", "#FFFFFF"],
    "--color-icon-secondary": ["#555555", "#E5E5DF"],
    "--color-icon-disabled": ["#AAAAAA", "#AAAAAA"],
    "--color-border": ["#E5E5DF", "#555555"],
    "--color-border-emphasized": ["#AAAAAA", "#AAAAAA"],
    "--color-border-control": ["#E5E5DF", "#555555"],
    "--color-info": ["#216BA5", "#216BA5"],
    "--color-info-muted": ["#E8F1F7", "#1B3A52"],
    "--color-on-info": ["#FFFFFF", "#FFFFFF"],
    "--color-text-info": ["#216BA5", "#8FBFDF"],
    "--color-error": ["#ED1846", "#ED1846"],
    "--color-error-muted": ["#FDE8ED", "#5C1424"],
    "--color-on-error": ["#FFFFFF", "#FFFFFF"],
    "--color-text-error": ["#ED1846", "#F7A0B4"],
    "--color-success": ["#658022", "#97BE32"],
    "--color-success-muted": ["#FFFEE2", "#42442C"],
    "--color-on-success": ["#FFFFFF", "#333333"],
    "--color-text-success": ["#658022", "#97BE32"],
    "--radius-element": "4px",
    "--radius-container": "8px",
    "--radius-full": "999px",
  },
});
