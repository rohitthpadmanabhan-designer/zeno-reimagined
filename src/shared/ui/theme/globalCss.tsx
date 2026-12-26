const globalCss = {
  ":root": {
    "--gui-canvas": "#f0f0f2",
    "--gui-surface": "#f8f8fa",
    "--gui-raised": "#ffffff",
    "--gui-overlay": "#ffffff",
    "--gui-fg": "#18181a",
    "--gui-muted": "#4d4d52",
    "--gui-subtle": "#626267",
    "--gui-line": "rgb(0 0 0 / 0.08)",
    "--gui-line-strong": "rgb(0 0 0 / 0.14)",
    "--gui-fill": "rgb(0 0 0 / 0.055)",
    "--gui-hover": "rgb(0 0 0 / 0.045)",
    "--gui-edge": "rgb(0 0 0 / 0.43)",
    "--gui-primary": "#788C15",
    "--gui-primary-hover": "#5B6F00",
    "--gui-primary-pressed": "#434625",
    "--gui-primary-soft": "rgb(120 140 21 / 0.12)",
    "--gui-primary-fg": "#FCFCF8",
    "--gui-on-primary": "#FCFCF8",
    "--gui-accent-text": "#788C15",
    "--gui-elevation-raised":
      "0 1px 3px rgb(0 0 0 / 0.08), 0 4px 12px rgb(0 0 0 / 0.04)",
    "--gui-elevation-control":
      "0 0 0 0.5px rgb(0 0 0 / 0.06), 0 1px 2px rgb(0 0 0 / 0.14)",
    "--gui-elevation-popover":
      "0 10px 28px rgb(0 0 0 / 0.12), 0 2px 6px rgb(0 0 0 / 0.06)",
    "--gui-elevation-panel":
      "0 4px 16px rgb(0 0 0 / 0.14), 0 1px 3px rgb(0 0 0 / 0.06)",
    "--gui-ease-out": "cubic-bezier(0.23, 1, 0.32, 1)",
  },
  ".dark": {
    "--gui-canvas": "#161618",
    "--gui-surface": "#1e1e21",
    "--gui-raised": "#26262a",
    "--gui-overlay": "#2f2f34",
    "--gui-fg": "#f0f0f2",
    "--gui-muted": "#b8b8bf",
    "--gui-subtle": "#a0a0a8",
    "--gui-line": "rgb(255 255 255 / 0.08)",
    "--gui-line-strong": "rgb(255 255 255 / 0.15)",
    "--gui-fill": "rgb(255 255 255 / 0.08)",
    "--gui-hover": "rgb(255 255 255 / 0.07)",
    "--gui-edge": "rgb(255 255 255 / 0.36)",
    "--gui-primary": "#788C15",
    "--gui-primary-hover": "#5B6F00",
    "--gui-primary-pressed": "#434625",
    "--gui-primary-soft": "rgb(120 140 21 / 0.22)",
    "--gui-primary-fg": "#FCFCF8",
    "--gui-on-primary": "#FCFCF8",
    "--gui-accent-text": "#B2C248",
    "--gui-elevation-panel": "0 4px 16px rgb(0 0 0 / 0.55)",
    "--gui-elevation-popover":
      "0 10px 28px rgb(0 0 0 / 0.5), 0 2px 6px rgb(0 0 0 / 0.3)",
  },
  html: {
    colorScheme: "dark",
  },
  body: {
    fontFamily: "body",
    WebkitFontSmoothing: "antialiased",
    MozOsxFontSmoothing: "grayscale",
    color: "var(--gui-fg)",
    backgroundColor: "var(--gui-canvas)",
  },
  '[data-scope="date-picker"][data-part="positioner"]': {
    "--z-index": "2000 !important",
  },
  h2: {
    marginBottom: 4,
    fontSize: "lg",
    fontWeight: "bold",
  },
  h3: {
    marginBottom: 4,
    fontWeight: "bold",
  },
  ul: {
    marginTop: 4,
    marginBottom: 4,
    listStyleType: "disc",
    paddingLeft: 4,
  },
  ol: {
    marginTop: 4,
    marginBottom: 4,
    listStyleType: "decimal",
    paddingLeft: 4,
  },
  p: {
    marginTop: 4,
    marginBottom: 4,
  },
};

export default globalCss;
