import { InfoIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";

import { Button } from "@/src/shared/ui/coss/button";
import { Switch } from "@/src/shared/ui/coss/switch";
import { cn } from "@/src/shared/lib/cn";
import {
  CATALOG_CARD_HEIGHT_PX,
  CATALOG_CARD_WIDTH_PX,
} from "@/src/shared/lib/exploration-layout/exploration-layout";

import { toggleAriaLabel as mapToggleAriaLabel } from "@/src/shared/ui/entity-card";

import { Tooltip } from "@/src/shared/ui/tooltip";

export interface CatalogCardProps {
  thumbnail: ReactNode;
  typeLabel: string;
  typeLabelColor: string;
  title: string;
  description?: string;
  selected?: boolean;
  /** Optional background applied to the card when `selected` is true (e.g. a light tint). */
  selectedBg?: string;
  showOnMap: boolean;
  onShowOnMapChange: (checked: boolean) => void;
  /** Visible label beside the footer toggle. Defaults to "Show on map". */
  toggleLabel?: string;
  /** Accessible name for the footer toggle. Defaults to a show/hide-on-map phrasing. */
  toggleAriaLabel?: string;
  /** Disables the footer toggle (e.g. an analysis that can't be added). */
  toggleDisabled?: boolean;
  /** Identifies the panel this card belongs to for analytics (e.g. GTM). */
  dataPanel?: string;
  /** Optional info button click handler. When omitted, the info button is hidden. */
  onInfoClick?: () => void;
  /** Info button tooltip / aria text. */
  infoTooltip?: string;
  /**
   * Optional action node rendered in the top-right of the card header (same row
   * as the type label).
   */
  titleActions?: ReactNode;
  /**
   * Optional badge rendered next to the type label (e.g. a verification badge on
   * insight cards). Sits left of `titleActions`.
   */
  badge?: ReactNode;
}

/**
 * Generic catalog card primitive — taller than the shared `InfoCard`, with
 * metadata stacked above a divider and a labelled show-on-map toggle. Only the
 * Analyses panel and the curated list still use it; they move to `EntityCard`
 * next.
 */
export function CatalogCard({
  thumbnail,
  typeLabel,
  typeLabelColor,
  title,
  description,
  selected = false,
  selectedBg,
  showOnMap,
  onShowOnMapChange,
  toggleLabel = "Show on map",
  toggleAriaLabel,
  toggleDisabled = false,
  dataPanel,
  onInfoClick,
  infoTooltip,
  titleActions,
  badge,
}: CatalogCardProps) {
  return (
    <div
      className={cn(
        "flex max-w-full shrink-0 overflow-hidden rounded-[4px] transition-[border-color,background-color] duration-150 ease-out",
        selected
          ? "border-2 border-primary"
          : "border border-[rgba(19,22,25,0.3)]"
      )}
      style={{
        width: `${CATALOG_CARD_WIDTH_PX}px`,
        height: `${CATALOG_CARD_HEIGHT_PX}px`,
        backgroundColor: selected && selectedBg ? selectedBg : "#FFFFFF",
      }}
    >
      <div className="flex h-full w-24 shrink-0 overflow-hidden border-r border-[rgba(19,22,25,0.1)] bg-white">
        {thumbnail}
      </div>
      <div className="flex h-full min-w-0 flex-1 flex-col">
        <div className="min-w-0 px-4 pt-3 pb-2">
          {typeLabel && (
            <div className="flex h-4 min-w-0 items-center gap-2">
              <span
                className="min-w-0 whitespace-nowrap font-mono text-[10px] font-normal uppercase leading-4 tracking-[0.5px]"
                style={{ color: typeLabelColor }}
              >
                {typeLabel}
              </span>
              {badge}
              <div className="min-w-0 flex-1" />
              {titleActions}
            </div>
          )}
          <div className="mt-0.5 flex min-w-0 items-center gap-2">
            <span className="min-w-0 flex-1 truncate font-sans text-xs font-semibold leading-[1.5] text-[#3A4048]">
              {title}
            </span>
            {onInfoClick && (
              <Tooltip
                content={infoTooltip}
                positioning={{ placement: "top" }}
                showArrow
                variant="dark"
              >
                <Button
                  aria-label={`Show ${title} info`}
                  size="icon-xs"
                  variant="ghost"
                  className="shrink-0 text-[#656E7B]"
                  onClick={(e) => {
                    e.stopPropagation();
                    onInfoClick();
                  }}
                >
                  <InfoIcon size={16} />
                </Button>
              </Tooltip>
            )}
          </div>
          {description && (
            <p className="mt-0.5 truncate font-mono text-[10px] font-normal leading-4 text-[#656E7B]">
              {description}
            </p>
          )}
        </div>
        <div className="mt-auto border-t border-[rgba(19,22,25,0.1)]" />
        <div className="flex shrink-0 items-center gap-2 px-4 py-2.5">
          <Switch
            checked={showOnMap}
            onCheckedChange={(checked) => onShowOnMapChange(checked)}
            disabled={toggleDisabled}
            className="shrink-0"
            aria-label={
              toggleAriaLabel ?? mapToggleAriaLabel("map", title, showOnMap)
            }
            data-panel={dataPanel}
          />
          <span className="font-sans text-xs text-[#656E7B]">
            {toggleLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
