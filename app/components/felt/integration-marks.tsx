/** 16px brand marks for the upload combo integrations list. */

function Mark({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <svg
      className="ax-upload-combo-mark"
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden
      focusable="false"
    >
      <title>{label}</title>
      {children}
    </svg>
  );
}

/** NASA meatball — U.S. government work. */
export function NasaMark() {
  return (
    <Mark label="NASA">
      <circle cx="8" cy="8" r="8" fill="#0B3D91" />
      <ellipse
        cx="8"
        cy="8"
        rx="7.1"
        ry="2.7"
        fill="none"
        stroke="#fff"
        strokeWidth="1.05"
      />
      <path
        d="M2.2 9.6 13.8 5.2"
        stroke="#FC3D21"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      <circle cx="5.1" cy="4.2" r="0.55" fill="#fff" />
      <circle cx="8.6" cy="3.4" r="0.45" fill="#fff" />
      <circle cx="11.4" cy="5.1" r="0.4" fill="#fff" />
      <circle cx="4.2" cy="11.2" r="0.4" fill="#fff" />
    </Mark>
  );
}

/** Overture Maps Foundation mark — stacked map sheets. */
export function OvertureMark() {
  return (
    <Mark label="Overture Maps">
      <rect width="16" height="16" rx="4" fill="#5B4CFF" />
      <path d="M3.2 10.2 8 4.6l4.8 5.6H3.2Z" fill="#9BE7FF" />
      <path d="M4.1 11.6 8 7.2l3.9 4.4H4.1Z" fill="#fff" />
      <circle cx="8" cy="10.4" r="1.15" fill="#5B4CFF" />
    </Mark>
  );
}

/** ESA disc with the orbiting-e. */
export function EsaMark() {
  return (
    <Mark label="ESA">
      <circle cx="8" cy="8" r="8" fill="#003247" />
      <path
        d="M5.1 8.1c0-2.05 1.35-3.35 3.2-3.35 1.15 0 2.05.45 2.55 1.15L9.6 7.05c-.3-.4-.75-.6-1.3-.6-.85 0-1.45.6-1.45 1.65s.6 1.65 1.45 1.65c.55 0 1-.2 1.3-.6l1.25 1.15c-.5.7-1.4 1.15-2.55 1.15-1.85 0-3.2-1.3-3.2-3.35Z"
        fill="#fff"
      />
      <path
        d="M9.4 5.1c1.7.35 2.85 1.45 3.15 3.05"
        fill="none"
        stroke="#7ED0C8"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </Mark>
  );
}

/** Terrain tiles — mountain glyph on a tile. */
export function TerrainMark() {
  return (
    <Mark label="Terrain tiles">
      <rect
        x="0.5"
        y="0.5"
        width="15"
        height="15"
        rx="3.5"
        fill="#F4F6F8"
        stroke="#D0D5DD"
      />
      <path d="M2.2 12.4 6.1 6.2l2.1 3.1 2.2-3.6 3.4 6.7H2.2Z" fill="#111827" />
    </Mark>
  );
}
