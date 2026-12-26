import {
  ArrowsOutIcon,
  ChartBarIcon,
  CursorIcon,
  GearSixIcon,
  RulerIcon,
  ScissorsIcon,
  SparkleIcon,
  StackPlusIcon,
  UploadSimpleIcon,
} from "@phosphor-icons/react";
import useMapStore from "@/app/store/mapStore";
import useSidebarStore from "@/app/store/sidebarStore";
import { Button } from "@/src/shared/ui/coss/button";
import { Tooltip } from "@/src/shared/ui/tooltip";
import { cn } from "@/src/shared/lib/cn";
import {
  HORIZON_CANVAS_TOOLBAR_BOTTOM_PX,
  HORIZON_INSPECTOR_PANEL_WIDTH_PX,
  HORIZON_LAYERS_PANEL_WIDTH_PX,
  HORIZON_PANEL_INSET_PX,
} from "@/src/shared/lib/exploration-layout/horizon-felt-layout";

function ToolbarIcon({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip content={label} showArrow>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(
          "size-8 rounded",
          active && "bg-[#FA7319] text-[#24170F] hover:bg-[#FA7319]/90"
        )}
        onClick={onClick}
        aria-label={label}
      >
        {children}
      </Button>
    </Tooltip>
  );
}

export function HorizonCanvasToolbar() {
  const {
    toggleDataCatalog,
    toggleAreasPanel,
    toggleInsightsPanel,
    openHorizonAssistant,
    horizonInspectorOpen,
    horizonAssistantOpen,
  } = useSidebarStore();
  const {
    clearSelectionMode,
    cancelDrawing,
    startDrawing,
    selectionMode,
    toggleUploadAreaDialog,
  } = useMapStore();

  const insetSides =
    HORIZON_PANEL_INSET_PX +
    HORIZON_LAYERS_PANEL_WIDTH_PX +
    (horizonInspectorOpen && !horizonAssistantOpen
      ? HORIZON_INSPECTOR_PANEL_WIDTH_PX + HORIZON_PANEL_INSET_PX
      : HORIZON_PANEL_INSET_PX);

  const selectActive = !selectionMode;

  return (
    <div
      className="pointer-events-none absolute z-[1050] flex justify-center"
      style={{
        bottom: HORIZON_CANVAS_TOOLBAR_BOTTOM_PX,
        left: insetSides / 2,
        right: insetSides / 2,
      }}
    >
      <div className="pointer-events-auto flex h-10 items-center gap-0.5 rounded-lg border border-[#E3DFDB] bg-background px-1 shadow-[0_8px_24px_rgba(19,23,26,0.12)]">
        <ToolbarIcon
          label="Select"
          active={selectActive}
          onClick={() => {
            clearSelectionMode();
            cancelDrawing();
          }}
        >
          <CursorIcon size={16} weight="regular" />
        </ToolbarIcon>
        <ToolbarIcon
          label="Clip"
          onClick={() => {
            clearSelectionMode();
            startDrawing();
          }}
        >
          <ScissorsIcon size={16} />
        </ToolbarIcon>
        <span className="mx-0.5 h-4 w-px bg-border" aria-hidden />
        <ToolbarIcon label="Catalog" onClick={() => toggleDataCatalog()}>
          <StackPlusIcon size={16} />
        </ToolbarIcon>
        <ToolbarIcon label="Upload area" onClick={() => toggleUploadAreaDialog()}>
          <UploadSimpleIcon size={16} />
        </ToolbarIcon>
        <ToolbarIcon label="Compare areas" onClick={() => toggleAreasPanel()}>
          <ArrowsOutIcon size={16} />
        </ToolbarIcon>
        <ToolbarIcon label="Analyses" onClick={() => toggleInsightsPanel()}>
          <ChartBarIcon size={16} />
        </ToolbarIcon>
        <span className="mx-0.5 h-4 w-px bg-border" aria-hidden />
        <ToolbarIcon label="Settings">
          <GearSixIcon size={16} />
        </ToolbarIcon>
        <ToolbarIcon label="Measure">
          <RulerIcon size={16} />
        </ToolbarIcon>
        <ToolbarIcon label="Agent" onClick={() => openHorizonAssistant()}>
          <SparkleIcon size={16} weight="fill" />
        </ToolbarIcon>
      </div>
    </div>
  );
}