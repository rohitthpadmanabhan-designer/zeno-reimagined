"use client";
import { useCallback, useState } from "react";
import useMapStore from "@/app/store/mapStore";
import useSidebarStore from "@/app/store/sidebarStore";
import { useMapWidth } from "@/app/hooks/useMapWidth";
import { useMapZoom } from "@/src/shared/lib/hooks/use-map-zoom";
import { useMediaQuery } from "@/src/shared/lib/hooks/use-media-query";
import { cn } from "@/src/shared/lib/cn";
import {
  EXPLORATION_PANEL_GAP_PX,
  getMapControlsLeftPx,
} from "@/src/shared/lib/exploration-layout/exploration-layout";
import { ImageryZoomPill } from "@/src/features/imagery";
import { imageryZoomTarget } from "@/app/utils/imagery";

/** The legend column's footprint from the map's right edge (Map.tsx: 420px wide, right={3}). */
const LEGEND_COLUMN_FROM_RIGHT_PX = 420 + 12;

/**
 * Map overlay shown while visible satellite imagery is below its minimum zoom
 * (Planet only renders from zoom 10).
 */
export function ImageryZoomHint() {
  const mapRef = useMapStore((s) => s.mapRef);
  const layers = useMapStore((s) => s.layers);
  const target = imageryZoomTarget(layers, useMapZoom(mapRef));
  const mapWidthPx = useMapWidth();
  const { isChatFullSize, dataCatalogOpen, areasPanelOpen, insightsPanelOpen } =
    useSidebarStore();
  // The pill doesn't wrap, so its width is fixed once rendered.
  const [pillWidthPx, setPillWidthPx] = useState(0);
  const measurePill = useCallback((node: HTMLDivElement | null) => {
    if (node) setPillWidthPx(node.offsetWidth);
  }, []);
  const isDesktop = useMediaQuery("(min-width: 768px)", true);
  const coveredLeftPx = isDesktop
    ? getMapControlsLeftPx(
        isChatFullSize,
        dataCatalogOpen || areasPanelOpen || insightsPanelOpen
      )
    : 0;

  if (target === undefined) return null;

  const gapPx =
    (mapWidthPx ?? 0) -
    LEGEND_COLUMN_FROM_RIGHT_PX -
    (coveredLeftPx - EXPLORATION_PANEL_GAP_PX);
  const besideLegend =
    isDesktop && gapPx >= pillWidthPx + 2 * EXPLORATION_PANEL_GAP_PX;

  return (
    <div
      className={cn(
        "pointer-events-none flex shrink-0 justify-center",
        besideLegend && "absolute right-full bottom-0"
      )}
      style={
        besideLegend ? { position: "absolute", width: `${gapPx}px` } : undefined
      }
    >
      <ImageryZoomPill
        ref={measurePill}
        flexShrink={0}
        whiteSpace="nowrap"
        pointerEvents="all"
        // offset (not padding, which would persist on the map) lands the
        // AOI centre in the middle of the uncovered map.
        onZoomIn={() =>
          mapRef?.getMap().flyTo({ ...target, offset: [coveredLeftPx / 2, 0] })
        }
      />
    </div>
  );
}
