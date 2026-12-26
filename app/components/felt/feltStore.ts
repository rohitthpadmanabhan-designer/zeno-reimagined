import { create } from "zustand";
import useSidebarStore from "@/app/store/sidebarStore";
import useCommentStore from "./commentStore";

function closeExplorationPanels() {
  const sidebar = useSidebarStore.getState();
  sidebar.setDataCatalogOpen(false);
  sidebar.setAreasPanelOpen(false);
  sidebar.setInsightsPanelOpen(false);
}

/** Which surface fills the right-hand panel of the map workspace. */
export type FeltRightPanel = "inspector" | "assistant" | "comments" | null;

interface FeltWorkspaceState {
  /** Map-layer id open in the inspector. */
  selectedLayerId: string | null;
  rightPanel: FeltRightPanel;
  /** Left panel tab. */
  layersView: "legend" | "insights";
  /** Floating layers / insights column. */
  leftPanelOpen: boolean;
  /** AOI layer currently showing the on-map Ask composer. */
  askAreaLayerId: string | null;
  selectLayer: (id: string | null) => void;
  openAssistant: () => void;
  toggleAssistant: () => void;
  toggleComments: () => void;
  closeRightPanel: () => void;
  setLayersView: (view: "legend" | "insights") => void;
  setLeftPanelOpen: (open: boolean) => void;
  openAreaAsk: (layerId: string) => void;
  closeAreaAsk: () => void;
}

/**
 * UI state of the map workspace shell: the selected layer, what the right
 * panel shows and the left panel's tab. Selecting a layer opens the
 * inspector. The AI assistant is a floating composer beside it.
 */
const useFeltStore = create<FeltWorkspaceState>((set, get) => ({
  selectedLayerId: null,
  rightPanel: null,
  layersView: "legend",
  leftPanelOpen: true,
  askAreaLayerId: null,
  selectLayer: (id) => {
    if (!id) {
      set({
        selectedLayerId: null,
        rightPanel: get().rightPanel === "inspector" ? null : get().rightPanel,
      });
      return;
    }
    useCommentStore.getState().setPlacing(false);
    set({ selectedLayerId: id, rightPanel: "inspector" });
  },
  openAssistant: () => {
    useCommentStore.getState().setPlacing(false);
    closeExplorationPanels();
    set({ rightPanel: "assistant" });
  },
  toggleAssistant: () => {
    const next = get().rightPanel === "assistant" ? null : "assistant";
    if (next === "assistant") {
      useCommentStore.getState().setPlacing(false);
      closeExplorationPanels();
    }
    set({ rightPanel: next });
  },
  toggleComments: () => {
    const opening = get().rightPanel !== "comments";
    useCommentStore.getState().setPlacing(opening);
    if (!opening) useCommentStore.getState().cancelDraft();
    if (opening) closeExplorationPanels();
    set({ rightPanel: opening ? "comments" : null });
  },
  closeRightPanel: () => {
    useCommentStore.getState().setPlacing(false);
    set({ rightPanel: null });
  },
  setLayersView: (layersView) => set({ layersView }),
  setLeftPanelOpen: (leftPanelOpen) => set({ leftPanelOpen }),
  openAreaAsk: (layerId) => set({ askAreaLayerId: layerId }),
  closeAreaAsk: () => set({ askAreaLayerId: null }),
}));

/** Geometry shared by the floating panels and the map chrome beside them. */
export const FELT_PROJECT_TITLE = "Tree Cover loss (2025)";
export const FELT_TOPBAR_HEIGHT_PX = 48;
export const FELT_INSET_PX = 12;
export const FELT_LEFT_PANEL_WIDTH_PX = 280;
export const FELT_INSPECTOR_WIDTH_PX = 328;
export const FELT_ASSISTANT_WIDTH_PX = 412;
export const FELT_COMMENTS_WIDTH_PX = 280;

/** Left edge of catalog / canvas tools, after the floating layers column. */
export function feltLeftChromeLeft(leftPanelOpen: boolean): number {
  return leftPanelOpen
    ? FELT_LEFT_PANEL_WIDTH_PX + FELT_INSET_PX * 2
    : FELT_INSET_PX;
}

export function feltRightPanelWidth(panel: FeltRightPanel): number {
  if (panel === "inspector") return FELT_INSPECTOR_WIDTH_PX;
  if (panel === "assistant") return FELT_ASSISTANT_WIDTH_PX;
  if (panel === "comments") return FELT_COMMENTS_WIDTH_PX;
  return 0;
}

/** HorizonX Paper Pa4 brand primary (via `--gui-*` / `--brand-*`). */
export const FELT_ACCENT = "var(--gui-primary)";
export const FELT_ACCENT_HOVER = "var(--gui-primary-hover)";

/** Shared Horizon Gui floating-panel chrome. */
export const feltSurface = {
  bg: "var(--gui-raised)",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "var(--gui-line)",
  borderRadius: "12px",
  boxShadow: "var(--gui-elevation-panel)",
} as const;

export default useFeltStore;
