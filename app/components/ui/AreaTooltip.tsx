import { Box, Flex, Text } from "@chakra-ui/react";
import {
  BirdIcon,
  MapTrifoldIcon,
  ShieldCheckIcon,
  TreeIcon,
  UsersThreeIcon,
  type Icon,
} from "@phosphor-icons/react";
import { Popup, useMap } from "react-map-gl/maplibre";

import type {
  BoundaryFeatureDetails,
  BoundarySourceKind,
} from "@/app/utils/boundaryFeatureDetails";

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

const CARD_WIDTH = 248;

const SOURCE_THUMB: Record<BoundarySourceKind, { Icon: Icon; label: string }> =
  {
    gadm: { Icon: MapTrifoldIcon, label: "Administrative boundaries" },
    kba: { Icon: BirdIcon, label: "Key biodiversity areas" },
    wdpa: { Icon: ShieldCheckIcon, label: "Protected areas" },
    landmark: { Icon: UsersThreeIcon, label: "Indigenous and community lands" },
    concession: { Icon: TreeIcon, label: "Concessions" },
  };

// Where the card's corner sits relative to the cursor, per anchor. The card
// prefers below-right ("top-left" anchor), clear of the pointer hand. Not
// `as const`: Popup's `offset` prop does not accept readonly tuples.
const CURSOR_OFFSET = {
  "top-left": [20, 24],
  "top-right": [-20, 24],
  "bottom-left": [20, -12],
  "bottom-right": [-20, -12],
} satisfies Record<string, [number, number]>;

type TooltipAnchor = keyof typeof CURSOR_OFFSET;

const EXPECTED_SIZE = {
  details: { width: CARD_WIDTH, height: 176 },
  hint: { width: 200, height: 40 },
} as const;

interface Size {
  width: number;
  height: number;
}

/**
 * Below-right of the cursor by default; flips to the left near the right
 * edge and above near the bottom edge, so the card stays inside the map.
 */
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

  // The area name is resolved synchronously from vector-tile properties, but a
  // feature's name props aren't always populated the instant it's hovered.
  // Treat an empty name as "still resolving" and show a placeholder rather
  // than a blank or generic label, swapping in the real name once available.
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
      className={details ? "area-tooltip-popup" : "area-tooltip-popup is-hint"}
    >
      {details ? (
        <AreaDetailsCard details={details} />
      ) : (
        <p className="ax-area-hint">{resolvedName || "..."}</p>
      )}
    </Popup>
  );
}

/**
 * Hover card for a boundary feature: kind, title, facts, source mark.
 * Read-only (it follows the cursor), so no close button.
 */
export function AreaDetailsCard({
  details,
}: {
  details: BoundaryFeatureDetails;
}) {
  const { kind, title, status, rows, source, sourceKind } = details;
  const thumb = SOURCE_THUMB[sourceKind];
  const ThumbIcon = thumb.Icon;

  return (
    <Flex
      className="ax-area-card"
      direction="column"
      gap="10px"
      w={`${CARD_WIDTH}px`}
      px="12px"
      py="11px"
      bg="var(--gui-raised)"
      border="1px solid"
      borderColor="var(--gui-line)"
      borderRadius="12px"
      boxShadow="var(--gui-elevation-popover)"
      color="var(--gui-fg)"
      fontFamily="body"
      data-testid="area-details-card"
    >
      <Box>
        <Text
          fontFamily="mono"
          fontSize="10px"
          lineHeight="14px"
          letterSpacing="0.04em"
          color="var(--gui-subtle)"
          truncate
        >
          <Text
            as="span"
            color="var(--gui-accent-text)"
            letterSpacing="0.06em"
            fontWeight="500"
          >
            AREA
          </Text>
          {" · "}
          {kind}
        </Text>
        <Text
          mt="4px"
          fontSize="14px"
          fontWeight="semibold"
          lineHeight="18px"
          letterSpacing="-0.02em"
          color="var(--gui-fg)"
          lineClamp={2}
        >
          {title}
        </Text>
      </Box>

      {(status || rows.length > 0) && (
        <Flex direction="column">
          {status && (
            <DetailRow label="Status">
              <Text
                as="span"
                px="6px"
                py="1px"
                bg="var(--gui-primary-soft)"
                borderRadius="4px"
                fontFamily="mono"
                fontSize="9px"
                lineHeight="12px"
                letterSpacing="0.04em"
                color="var(--gui-accent-text)"
                truncate
              >
                {status}
              </Text>
            </DetailRow>
          )}
          {rows.map(({ label, value }) => (
            <DetailRow key={label} label={label}>
              <Text
                fontSize="12px"
                fontWeight="medium"
                lineHeight="16px"
                color="var(--gui-fg)"
                textAlign="right"
                lineClamp={2}
              >
                {value}
              </Text>
            </DetailRow>
          ))}
        </Flex>
      )}

      <Flex
        align="center"
        gap="8px"
        pt="8px"
        mt="2px"
        borderTop="1px solid"
        borderColor="var(--gui-line)"
      >
        <Flex
          w="28px"
          h="28px"
          flexShrink={0}
          align="center"
          justify="center"
          borderRadius="7px"
          bg="var(--gui-fill)"
          color="var(--gui-muted)"
          aria-hidden
          title={thumb.label}
        >
          <ThumbIcon size={15} weight="duotone" />
        </Flex>
        <Box minW={0} flex="1">
          <Text
            fontSize="11px"
            fontWeight="medium"
            lineHeight="14px"
            color="var(--gui-fg)"
            truncate
          >
            {source}
          </Text>
          <Text
            fontSize="10px"
            lineHeight="13px"
            color="var(--gui-subtle)"
            mt="1px"
          >
            Click to select this area
          </Text>
        </Box>
      </Flex>
    </Flex>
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
    <Flex
      justify="space-between"
      align="center"
      gap="12px"
      py="5px"
      borderBottom="1px solid"
      borderColor="var(--gui-line)"
      _last={{ borderBottom: "none" }}
    >
      <Text
        fontSize="11px"
        lineHeight="16px"
        color="var(--gui-subtle)"
        flexShrink={0}
      >
        {label}
      </Text>
      <Flex minW={0} justify="flex-end">
        {children}
      </Flex>
    </Flex>
  );
}

export default AreaTooltip;
