// Ordered for maximum colorblind-safe contrast between neighbours:
//   blue → orange → green → pink → cyan → red → purple → yellow → mint → berenjena
const CHART_COLORS = [
  "#3b82f6",
  "#FF9916",
  "#00A651",
  "#F26798",
  "#01B9F3",
  "#FF452C",
  "#BA4AFF",
  "#FFD80B",
  "#00DCA7",
  "#895277",
];

/**
 * Retrieves an ordered array of chart colors for the Zeno palette.
 *
 * The order is chosen to maximise perceptual distance for common forms
 * of color-vision deficiency (deuteranopia, protanopia, tritanopia).
 * Adjacent colors in the sequence should remain distinguishable even
 * when reds/greens or blues/yellows are confused.
 *
 * @returns An array of hex color strings.
 */
export default function getChartColors(): string[] {
  return CHART_COLORS;
}

/**
 * Stroke dash patterns for multi-series line / area charts.
 * Using distinct dash arrays provides a secondary (non-color) encoding
 * so that series remain distinguishable for colorblind users or in
 * greyscale print.
 *
 * Index 0 = solid (primary series), then increasingly distinctive dashes.
 */
export const STROKE_DASH_PATTERNS: string[] = [
  "0", // solid
  "6 3", // short dash
  "2 2", // dotted
  "10 4", // long dash
  "10 4 2 4", // dash-dot
  "6 3 2 3 2 3", // dash-dot-dot
  "14 4", // extra-long dash
  "4 4", // medium dash
  "8 3 2 3", // long-dash-dot
  "2 6", // sparse dot
];
