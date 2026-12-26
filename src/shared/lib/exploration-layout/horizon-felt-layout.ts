/** Paper artboard a3U7 — Horizon Felt map workspace geometry. */

import { EXPLORATION_PANEL_GAP_PX } from "@/src/shared/lib/exploration-layout/exploration-layout";

export const HORIZON_TOP_BAR_HEIGHT_PX = 62;
export const HORIZON_PANEL_INSET_PX = 16;
export const HORIZON_LAYERS_PANEL_WIDTH_PX = 296;
export const HORIZON_INSPECTOR_PANEL_WIDTH_PX = 396;
export const HORIZON_CANVAS_TOOLBAR_BOTTOM_PX = 36;

export function horizonMapCanvasTopPx(): number {
  return HORIZON_TOP_BAR_HEIGHT_PX + HORIZON_PANEL_INSET_PX;
}

/** Left offset for catalog / areas column when the felt layers panel is docked. */
export function getHorizonCatalogLeftPx(): number {
  return HORIZON_PANEL_INSET_PX + HORIZON_LAYERS_PANEL_WIDTH_PX + EXPLORATION_PANEL_GAP_PX;
}

/** Map controls clear the left layers column. */
export function getHorizonMapControlsLeftPx(): number {
  return (
    HORIZON_PANEL_INSET_PX +
    HORIZON_LAYERS_PANEL_WIDTH_PX +
    EXPLORATION_PANEL_GAP_PX
  );
}

/** Chat docks on the right; reserve inspector width when it is open. */
export function getHorizonChatRightPx(inspectorOpen: boolean): number {
  if (!inspectorOpen) {
    return HORIZON_PANEL_INSET_PX;
  }
  return (
    HORIZON_PANEL_INSET_PX +
    HORIZON_INSPECTOR_PANEL_WIDTH_PX +
    EXPLORATION_PANEL_GAP_PX
  );
}

export function getHorizonMapCoveredLeftPx(): number {
  return getHorizonMapControlsLeftPx();
}

export function getHorizonMapCoveredRightPx(inspectorOpen: boolean): number {
  if (!inspectorOpen) return 0;
  return HORIZON_INSPECTOR_PANEL_WIDTH_PX + HORIZON_PANEL_INSET_PX;
}
