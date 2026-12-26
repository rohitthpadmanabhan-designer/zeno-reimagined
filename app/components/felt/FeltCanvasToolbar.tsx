import {
  ChartBarIcon,
  ChatTeardropDotsIcon,
  CursorIcon,
  GearSixIcon,
  PolygonIcon,
  SparkleIcon,
  type Icon,
} from "@phosphor-icons/react";

import useMapStore from "@/app/store/mapStore";
import useSidebarStore from "@/app/store/sidebarStore";
import { ENTITY_KINDS } from "@/src/shared/ui/entity-card";
import useFeltStore, {
  FELT_INSET_PX,
  FELT_LEFT_PANEL_WIDTH_PX,
  feltRightPanelWidth,
} from "./feltStore";
import { FeltUploadCombo } from "./FeltUploadCombo";
import "./felt-canvas-toolbar.css";

type CanvasToolId =
  | "select"
  | "point-ask"
  | "catalog"
  | "upload"
  | "compare"
  | "chart"
  | "settings"
  | "ai";

function CanvasToolButton({
  toolId,
  label,
  active,
  icon: ToolIcon,
  onClick,
}: {
  toolId: CanvasToolId;
  label: string;
  active: boolean;
  icon: Icon;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={active ? "ax-canvas-tool is-active" : "ax-canvas-tool"}
      aria-label={label}
      aria-pressed={active}
      data-canvas-tool={toolId}
      onClick={onClick}
    >
      <ToolIcon size={18} weight={active ? "fill" : "regular"} aria-hidden />
    </button>
  );
}

/**
 * Bottom-center spatial toolbar on the map workspace.
 * Layout and control set follow Paper · Maps · Canvas tools (a6HV).
 */
export function FeltCanvasToolbar() {
  const isDrawingMode = useMapStore((s) => s.isDrawingMode);
  const dialogVisible = useMapStore((s) => s.dialogVisible);
  const selectionMode = useMapStore((s) => s.selectionMode);
  const setSelectionMode = useMapStore((s) => s.setSelectionMode);
  const clearSelectionMode = useMapStore((s) => s.clearSelectionMode);
  const cancelDrawing = useMapStore((s) => s.cancelDrawing);
  const toggleUploadAreaDialog = useMapStore((s) => s.toggleUploadAreaDialog);

  const {
    dataCatalogOpen,
    areasPanelOpen,
    insightsPanelOpen,
    toggleDataCatalog,
    toggleAreasPanel,
    toggleInsightsPanel,
  } = useSidebarStore();

  const rightPanel = useFeltStore((s) => s.rightPanel);
  const openAssistant = useFeltStore((s) => s.openAssistant);
  const closeRightPanel = useFeltStore((s) => s.closeRightPanel);
  const pointAskActive = useFeltStore((s) => s.pointAskActive);
  const activatePointAsk = useFeltStore((s) => s.activatePointAsk);
  const deactivatePointAsk = useFeltStore((s) => s.deactivatePointAsk);
  const panelWidth = feltRightPanelWidth(rightPanel);
  const hostRight = FELT_INSET_PX + panelWidth + (panelWidth > 0 ? 8 : 0);

  const selectActive =
    !isDrawingMode &&
    !pointAskActive &&
    !dataCatalogOpen &&
    !areasPanelOpen &&
    !insightsPanelOpen &&
    rightPanel !== "assistant" &&
    !dialogVisible &&
    selectionMode?.type !== "Uploading";

  const catalogActive = dataCatalogOpen;
  const uploadActive = dialogVisible || selectionMode?.type === "Uploading";
  const compareActive = areasPanelOpen;
  const chartActive = insightsPanelOpen;
  const settingsActive = false;
  const aiActive = rightPanel === "assistant";

  function activateSelect() {
    if (isDrawingMode) cancelDrawing();
    clearSelectionMode();
    deactivatePointAsk();
    if (dialogVisible) toggleUploadAreaDialog();
    if (dataCatalogOpen) toggleDataCatalog();
    if (areasPanelOpen) toggleAreasPanel();
    if (insightsPanelOpen) toggleInsightsPanel();
    if (rightPanel === "assistant") closeRightPanel();
  }

  function activatePointAskTool() {
    if (isDrawingMode) cancelDrawing();
    clearSelectionMode();
    if (dialogVisible) toggleUploadAreaDialog();
    if (dataCatalogOpen) toggleDataCatalog();
    if (areasPanelOpen) toggleAreasPanel();
    if (insightsPanelOpen) toggleInsightsPanel();
    if (rightPanel === "assistant") closeRightPanel();
    if (pointAskActive) deactivatePointAsk();
    else activatePointAsk();
  }

  function activateCatalog() {
    if (isDrawingMode) cancelDrawing();
    clearSelectionMode();
    deactivatePointAsk();
    toggleDataCatalog();
  }

  function activateUpload() {
    if (isDrawingMode) cancelDrawing();
    deactivatePointAsk();
    toggleUploadAreaDialog();
    setSelectionMode({ type: "Uploading", name: undefined });
  }

  function activateCompare() {
    if (isDrawingMode) cancelDrawing();
    clearSelectionMode();
    deactivatePointAsk();
    toggleAreasPanel();
  }

  function activateChart() {
    if (isDrawingMode) cancelDrawing();
    clearSelectionMode();
    deactivatePointAsk();
    toggleInsightsPanel();
  }

  function activateAi() {
    if (isDrawingMode) cancelDrawing();
    clearSelectionMode();
    deactivatePointAsk();
    openAssistant();
  }

  return (
    <div
      className="ax-canvas-toolbar-host"
      style={{
        left: FELT_LEFT_PANEL_WIDTH_PX + FELT_INSET_PX * 2,
        right: hostRight,
      }}
      data-testid="canvas-spatial-toolbar"
    >
      <div className="ax-canvas-tools" role="toolbar" aria-label="Map tools">
        <CanvasToolButton
          toolId="select"
          label="Select"
          active={selectActive}
          icon={CursorIcon}
          onClick={activateSelect}
        />
        <CanvasToolButton
          toolId="point-ask"
          label="Point & Ask"
          active={pointAskActive}
          icon={ChatTeardropDotsIcon}
          onClick={activatePointAskTool}
        />
        <CanvasToolButton
          toolId="catalog"
          label="Explore datasets"
          active={catalogActive}
          icon={ENTITY_KINDS.dataset.Icon}
          onClick={activateCatalog}
        />
        <FeltUploadCombo
          active={uploadActive}
          onUploadFile={activateUpload}
          onBrowseSources={activateCatalog}
        />
        <CanvasToolButton
          toolId="compare"
          label="Areas"
          active={compareActive}
          icon={PolygonIcon}
          onClick={activateCompare}
        />
        <CanvasToolButton
          toolId="chart"
          label="Analyses"
          active={chartActive}
          icon={ChartBarIcon}
          onClick={activateChart}
        />
        <CanvasToolButton
          toolId="settings"
          label="Map settings"
          active={settingsActive}
          icon={GearSixIcon}
          onClick={() => {
            /* reserved — Paper settings slot; basemap lives in map controls */
          }}
        />
        <div className="ax-canvas-tool-rule" aria-hidden />
        <CanvasToolButton
          toolId="ai"
          label="AI assistant"
          active={aiActive}
          icon={SparkleIcon}
          onClick={activateAi}
        />
      </div>
    </div>
  );
}

export default FeltCanvasToolbar;
