import {
  ChartBarIcon,
  CursorIcon,
  GearSixIcon,
  PolygonIcon,
  StackSimpleIcon,
  type Icon,
} from "@phosphor-icons/react";
import { useEffect, type ReactNode } from "react";

import useMapStore from "@/app/store/mapStore";
import useSidebarStore from "@/app/store/sidebarStore";
import { Tooltip } from "@/src/shared/ui/tooltip";
import useFeltStore, {
  FELT_INSET_PX,
  feltLeftChromeLeft,
  feltRightPanelWidth,
} from "./feltStore";
import { FeltUploadCombo } from "./FeltUploadCombo";
import { HorizonMark } from "./HorizonMark";
import "./felt-canvas-toolbar.css";

type CanvasToolId =
  | "select"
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
  mark,
  onClick,
}: {
  toolId: CanvasToolId;
  label: string;
  active: boolean;
  icon?: Icon;
  mark?: ReactNode;
  onClick: () => void;
}) {
  return (
    <Tooltip
      content={label}
      openDelay={400}
      positioning={{ placement: "top" }}
      showArrow
    >
      <button
        type="button"
        className={active ? "ax-canvas-tool is-active" : "ax-canvas-tool"}
        aria-label={label}
        aria-pressed={active}
        data-canvas-tool={toolId}
        onClick={onClick}
      >
        {mark ??
          (ToolIcon ? (
            <ToolIcon
              size={18}
              weight={active ? "fill" : "regular"}
              aria-hidden
            />
          ) : null)}
      </button>
    </Tooltip>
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
  const openUploadDialog = useMapStore((s) => s.openUploadDialog);

  const {
    dataCatalogOpen,
    areasPanelOpen,
    insightsPanelOpen,
    toggleDataCatalog,
    toggleAreasPanel,
    toggleInsightsPanel,
    setDataCatalogOpen,
    setAreasPanelOpen,
    setInsightsPanelOpen,
  } = useSidebarStore();

  const rightPanel = useFeltStore((s) => s.rightPanel);
  const leftPanelOpen = useFeltStore((s) => s.leftPanelOpen);
  const openAssistant = useFeltStore((s) => s.openAssistant);
  const closeRightPanel = useFeltStore((s) => s.closeRightPanel);
  const panelWidth = feltRightPanelWidth(rightPanel);
  const hostRight = FELT_INSET_PX + panelWidth + (panelWidth > 0 ? 8 : 0);

  const selectActive =
    !isDrawingMode &&
    !dataCatalogOpen &&
    !areasPanelOpen &&
    !insightsPanelOpen &&
    rightPanel !== "assistant" &&
    rightPanel !== "comments" &&
    !dialogVisible &&
    selectionMode?.type !== "Uploading";

  const catalogActive = dataCatalogOpen;
  const uploadActive = dialogVisible || selectionMode?.type === "Uploading";
  const compareActive = areasPanelOpen;
  const chartActive = insightsPanelOpen;
  const settingsActive = false;
  const aiActive = rightPanel === "assistant";

  function dismissOthers(keep: CanvasToolId | "none") {
    if (isDrawingMode) cancelDrawing();
    if (keep !== "select") clearSelectionMode();
    if (keep !== "upload" && dialogVisible) toggleUploadAreaDialog();
    if (keep !== "catalog" && dataCatalogOpen) setDataCatalogOpen(false);
    if (keep !== "compare" && areasPanelOpen) setAreasPanelOpen(false);
    if (keep !== "chart" && insightsPanelOpen) setInsightsPanelOpen(false);
    if (keep !== "ai" && rightPanel) closeRightPanel();
  }

  function activateSelect() {
    dismissOthers("select");
    clearSelectionMode();
  }

  function activateCatalog() {
    dismissOthers("catalog");
    toggleDataCatalog();
  }

  function activateUpload(file?: File) {
    dismissOthers("upload");
    openUploadDialog(file);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "u") {
        e.preventDefault();
        if (e.shiftKey) return;
        if (isDrawingMode) cancelDrawing();
        setDataCatalogOpen(false);
        openUploadDialog();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cancelDrawing, isDrawingMode, openUploadDialog, setDataCatalogOpen]);

  function activateCompare() {
    dismissOthers("compare");
    toggleAreasPanel();
  }

  function activateChart() {
    dismissOthers("chart");
    toggleInsightsPanel();
  }

  function activateAi() {
    dismissOthers("ai");
    openAssistant();
  }

  return (
    <div
      className="ax-canvas-toolbar-host"
      style={{
        left: feltLeftChromeLeft(leftPanelOpen),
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
          toolId="catalog"
          label="Explore datasets"
          active={catalogActive}
          icon={StackSimpleIcon}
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
          mark={<HorizonMark className="ax-canvas-tool-mark" />}
          onClick={activateAi}
        />
      </div>
    </div>
  );
}

export default FeltCanvasToolbar;
