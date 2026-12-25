import { Popup, useMap } from "react-map-gl/maplibre";

import type { BoundaryFeatureDetails } from "@/app/utils/boundaryFeatureDetails";

export interface HoverInfo {
  lng: number;
  lat: number;
  name: string;
  /** Rich details for boundary-layer features; omitted → name-only hint. */
  details?: BoundaryFeatureDetails;
}

interface AreaTooltipProps {
  hoverInfo: HoverInfo | undefined;
}

// Colours from the Figma area detail card (GNW Playground, node 3877:7062).
const TOOLTIP = {
  eyebrow: "#4A64CB",
  text: "#3A4048",
  title: "#131619",
  label: "#656E7B",
  divider: "#F4F5F6",
  pillBg: "#F0F9B9",
  pillBorder: "rgba(142, 153, 84, 0.5)",
  pillText: "#23271A",
  sourceBg: "#F0F4FF",
} as const;

const CARD_WIDTH = 264;

const CURSOR_OFFSET = {
  "top-left": [20, 24],
  "top-right": [-20, 24],
  "bottom-left": [20, -12],
  "bottom-right": [-20, -12],
} satisfies Record<string, [number, number]>;

type TooltipAnchor = keyof typeof CURSOR_OFFSET;

const EXPECTED_SIZE = {
  details: { width: CARD_WIDTH, height: 280 },
  hint: { width: 200, height: 40 },
} as const;

interface Size {
  width: number;
  height: number;
}

export function pickTooltipAnchor(
  cursor: { x: number; y: number },
  map: Size,
  card: Size
): TooltipAnchor {
  const [rightGap, belowGap] = CURSOR_OFFSET["top-left"];
  const fitsBelow = cursor.y + belowGap + card.height <= map.height;
  const fitsRight = cursor.x + rightGap + card.width <= map.width;
  return `${fitsBelow ? "top" : "bottom"}-${fitsRight ? "left" : "right"}`;
}

function AreaTooltip({ hoverInfo }: AreaTooltipProps) {
  const { current: map } = useMap();

  if (!hoverInfo) return null;

  const resolvedName = hoverInfo.name?.trim();
  const { details } = hoverInfo;

  const anchor: TooltipAnchor = map
    ? pickTooltipAnchor(
        map.project([hoverInfo.lng, hoverInfo.lat]),
        {
          width: map.getContainer().clientWidth,
          height: map.getContainer().clientHeight,
        },
        details ? EXPECTED_SIZE.details : EXPECTED_SIZE.hint
      )
    : "top-left";

  return (
    <Popup
      longitude={hoverInfo.lng}
      latitude={hoverInfo.lat}
      anchor={anchor}
      offset={CURSOR_OFFSET[anchor]}
      closeButton={false}
      maxWidth="none"
      className={details ? "area-tooltip-popup" : undefined}
    >
      {details ? (
        <AreaDetailsCard details={details} />
      ) : (
        <p className="hint">{resolvedName || "..."}</p>
      )}
    </Popup>
  );
}

/**
 * Hover card for a boundary feature.
 */
export function AreaDetailsCard({
  details,
}: {
  details: BoundaryFeatureDetails;
}) {
  const { kind, title, status, rows, source } = details;

  return (
    <div
      className="flex flex-col gap-2.5 rounded-[12px] bg-white px-4 py-3 font-sans shadow-[0_2px_4px_rgba(0,0,0,0.1),0_4px_6px_rgba(0,0,0,0.1)]"
      style={{ width: `${CARD_WIDTH}px` }}
      data-testid="area-details-card"
    >
      <div>
        <p
          className="truncate font-mono text-[10px] leading-[14px]"
          style={{ color: TOOLTIP.text }}
        >
          <span className="tracking-[0.6px]" style={{ color: TOOLTIP.eyebrow }}>
            AREA
          </span>{" "}
          · {kind}
        </p>
        <p
          className="mt-1 line-clamp-2 text-base leading-5 font-semibold"
          style={{ color: TOOLTIP.title }}
        >
          {title}
        </p>
      </div>

      {(status || rows.length > 0) && (
        <div className="flex flex-col">
          {status && (
            <DetailRow label="Status">
              <span
                className="truncate rounded-[4px] border px-1.5 py-px font-mono text-[9px] leading-3 tracking-[0.06em]"
                style={{
                  backgroundColor: TOOLTIP.pillBg,
                  borderColor: TOOLTIP.pillBorder,
                  color: TOOLTIP.pillText,
                }}
              >
                {status}
              </span>
            </DetailRow>
          )}
          {rows.map(({ label, value }) => (
            <DetailRow key={label} label={label}>
              <p
                className="line-clamp-2 text-right text-xs leading-4 font-medium"
                style={{ color: TOOLTIP.title }}
              >
                {value}
              </p>
            </DetailRow>
          ))}
        </div>
      )}

      <div
        className="rounded-[4px] px-2 py-1.5"
        style={{ backgroundColor: TOOLTIP.sourceBg }}
      >
        <p className="text-[11px] leading-4" style={{ color: TOOLTIP.text }}>
          Source: {source}
        </p>
      </div>

      <p
        className="text-[11px] leading-[14px]"
        style={{ color: TOOLTIP.label }}
      >
        Click to select this area
      </p>
    </div>
  );
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="flex items-center justify-between gap-3 border-b py-1.5 last:border-b-0"
      style={{ borderColor: TOOLTIP.divider }}
    >
      <span
        className="shrink-0 text-[11px] leading-4"
        style={{ color: TOOLTIP.label }}
      >
        {label}
      </span>
      <div className="flex min-w-0 justify-end">{children}</div>
    </div>
  );
}

export default AreaTooltip;
