/** Chakra `--gui-*` aliases map to HorizonX Paper Pa4 (01MAKPTZN3Z2WESZ168XWJF21J). Brand scale: horizon-brand-paper.css */
const globalCss = {
  ":root": {
    "--gui-canvas": "var(--neutral-50, #fcfcf8)",
    "--gui-surface": "var(--neutral-100, #f7f7f2)",
    "--gui-raised": "#ffffff",
    "--gui-overlay": "#ffffff",
    "--gui-fg": "var(--neutral-800, #292929)",
    "--gui-muted": "var(--neutral-600, #72726e)",
    "--gui-subtle": "var(--neutral-400, #acada8)",
    "--gui-line": "var(--line-oats, rgb(71 67 42 / 0.2))",
    "--gui-line-strong": "var(--neutral-200, #eaebe5)",
    "--gui-fill": "var(--neutral-150, #f2f2ec)",
    "--gui-hover": "var(--neutral-150, #f2f2ec)",
    "--gui-edge": "var(--neutral-500, #818179)",
    "--gui-primary": "var(--brand-500, #0066ff)",
    "--gui-primary-hover": "var(--brand-600, #005be5)",
    "--gui-primary-pressed": "var(--brand-700, #0054d6)",
    "--gui-primary-soft": "var(--brand-100, #e5eacd)",
    "--gui-accent-text": "var(--brand-400, #788c15)",
    "--gui-ring": "var(--neutral-600, #72726e)",
    "--gui-on-primary": "var(--neutral-50, #fcfcf8)",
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
    "--gui-primary": "var(--brand-500, #0066ff)",
    "--gui-primary-hover": "var(--brand-600, #005be5)",
    "--gui-primary-pressed": "var(--brand-700, #0054d6)",
    "--gui-primary-soft":
      "color-mix(in srgb, var(--brand-500, #5b6f00) 22%, transparent)",
    "--gui-accent-text": "var(--brand-200, #d1e043)",
    "--gui-ring": "#b8b8bf",
    "--gui-on-primary": "#ffffff",
    "--gui-elevation-panel": "0 4px 16px rgb(0 0 0 / 0.55)",
    "--gui-elevation-popover":
      "0 10px 28px rgb(0 0 0 / 0.5), 0 2px 6px rgb(0 0 0 / 0.3)",
  },
  html: {
    colorScheme: "dark",
  },
  "html.light": {
    colorScheme: "light",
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
