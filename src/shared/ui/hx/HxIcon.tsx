import type { CSSProperties } from "react";

/** Phosphor-aligned 1.5px stroke set from Paper Pb8 `HxIcon`. */
export type HxIconName =
  | "search"
  | "plus"
  | "minus"
  | "x"
  | "check"
  | "chevron-down"
  | "chevron-up"
  | "chevron-left"
  | "chevron-right"
  | "arrow-right"
  | "arrow-left"
  | "layers"
  | "map"
  | "sparkle"
  | "send"
  | "filter"
  | "user"
  | "settings"
  | "sun"
  | "moon"
  | "more-horizontal"
  | "trash"
  | "edit"
  | "download"
  | "upload"
  | "external-link"
  | "pin"
  | "globe"
  | "calendar"
  | "file-text"
  | "chart"
  | "link"
  | "error"
  | "warning"
  | "success";

const ICON_PATHS: Record<HxIconName, string[]> = {
  search: ["M11 3a8 8 0 1 1 0 16 8 8 0 0 1 0-16z", "M21 21l-4.35-4.35"],
  plus: ["M12 5v14", "M5 12h14"],
  minus: ["M5 12h14"],
  x: ["M18 6L6 18", "M6 6l12 12"],
  check: ["M20 6L9 17l-5-5"],
  "chevron-down": ["M6 9l6 6 6-6"],
  "chevron-up": ["M18 15l-6-6-6 6"],
  "chevron-left": ["M15 18l-6-6 6-6"],
  "chevron-right": ["M9 18l6-6-6-6"],
  "arrow-right": ["M5 12h14", "M13 6l6 6-6 6"],
  "arrow-left": ["M19 12H5", "M11 18l-6-6 6-6"],
  layers: ["M12 3l9 5-9 5-9-5 9-5z", "M3 13l9 5 9-5", "M3 17l9 5 9-5"],
  map: ["M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z", "M9 4v14", "M15 6v14"],
  sparkle: ["M12 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6z"],
  send: ["M21 3L10 14", "M21 3l-7 18-4-7-7-4 18-7z"],
  filter: ["M3 5h18l-7 8v5l-4 2v-7L3 5z"],
  user: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M4 20a8 8 0 0 1 16 0"],
  settings: [
    "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    "M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.5 1z",
  ],
  sun: [
    "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    "M12 2v2",
    "M12 20v2",
    "M4.9 4.9l1.4 1.4",
    "M17.7 17.7l1.4 1.4",
    "M2 12h2",
    "M20 12h2",
    "M4.9 19.1l1.4-1.4",
    "M17.7 6.3l1.4-1.4",
  ],
  moon: ["M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"],
  "more-horizontal": ["M5 12h.01", "M12 12h.01", "M19 12h.01"],
  trash: [
    "M4 7h16",
    "M10 11v6",
    "M14 11v6",
    "M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13",
    "M9 7V4h6v3",
  ],
  edit: ["M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"],
  download: [
    "M21 15v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4",
    "M7 10l5 5 5-5",
    "M12 15V3",
  ],
  upload: [
    "M21 15v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4",
    "M17 8l-5-5-5 5",
    "M12 3v12",
  ],
  "external-link": [
    "M15 4h5v5",
    "M10 14L20 4",
    "M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6",
  ],
  pin: [
    "M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z",
    "M12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  ],
  globe: [
    "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z",
    "M3 12h18",
    "M12 3a13 13 0 0 1 0 18",
    "M12 3a13 13 0 0 0 0 18",
  ],
  calendar: [
    "M4 5h16a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
    "M8 3v4",
    "M16 3v4",
    "M3 10h18",
  ],
  "file-text": [
    "M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8l-5-5z",
    "M14 3v5h5",
    "M9 13h6",
    "M9 17h4",
  ],
  chart: ["M4 19h16", "M7 15v-4", "M12 15V7", "M17 15v-6"],
  link: [
    "M10 13a4.5 4.5 0 0 0 6.4.4l2.5-2.5a4.5 4.5 0 0 0-6.4-6.4L11 6",
    "M14 11a4.5 4.5 0 0 0-6.4-.4L5.1 13a4.5 4.5 0 0 0 6.4 6.4L13 18",
  ],
  error: ["M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z", "M15 9l-6 6", "M9 9l6 6"],
  warning: ["M12 4L3 20h18L12 4z", "M12 10v4", "M12 17h.01"],
  success: ["M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z", "M8.5 12.5l2.5 2.5 4.5-5"],
};

export type HxIconProps = {
  name: HxIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  className?: string;
  style?: CSSProperties;
};

export function HxIcon({
  name,
  size = 16,
  color = "currentColor",
  strokeWidth = 1.5,
  className,
  style,
}: HxIconProps) {
  const paths = ICON_PATHS[name];
  const isDots = name === "more-horizontal";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={isDots ? 2.5 : strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ flexShrink: 0, display: "block", ...style }}
      aria-hidden
    >
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
