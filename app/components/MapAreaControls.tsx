import { useEffect, useState } from "react";
import {
  MinusIcon,
  PlusIcon,
  XIcon,
  MapTrifoldIcon,
} from "@phosphor-icons/react";
import useMapStore from "../store/mapStore";
import { Tooltip } from "@/src/shared/ui/tooltip";
import { Button } from "@/src/shared/ui/coss/button";
import { cn } from "@/src/shared/lib/cn";
import { BasemapSelector } from "./map/BasemapSelector";
import { ScaleBar } from "./map/ScaleBar";
import useSidebarStore from "../store/sidebarStore";
import { getMapControlsLeftPx } from "@/src/shared/lib/exploration-layout/exploration-layout";

function Wrapper({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute z-[100] flex h-full w-full flex-col items-start justify-end gap-2 border-4 pt-2 pb-4 pl-2 md:justify-start md:pb-0 md:pl-3",
        className
      )}
    >
      {children}
    </div>
  );
}

interface MapAreaControlsProps {
  basemapTiles: string;
  setBasemapTiles: (tileUrl: string) => void;
}
function MapAreaControls({
  basemapTiles,
  setBasemapTiles,
}: MapAreaControlsProps) {
  const {
    isDrawingMode,
    selectionMode,
    clearSelectionMode,
    cancelDrawing,
    mapRef,
  } = useMapStore();
  const { isChatFullSize, dataCatalogOpen, areasPanelOpen, insightsPanelOpen } =
    useSidebarStore();
  const catalogColumnOpen =
    dataCatalogOpen || areasPanelOpen || insightsPanelOpen;
  const mapControlsLeft = `${getMapControlsLeftPx(isChatFullSize, catalogColumnOpen)}px`;

  const [showTools, setShowTools] = useState(false);

  useEffect(() => {
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (isDrawingMode) {
          cancelDrawing();
        }
        clearSelectionMode();
      }
    };
    document.addEventListener("keyup", onKeyUp);
    return () => {
      document.removeEventListener("keyup", onKeyUp);
    };
  }, [clearSelectionMode, isDrawingMode, cancelDrawing]);

  return (
    <Wrapper
      className={cn(
        selectionMode
          ? "border-[var(--zeno-secondary-400)]"
          : "border-transparent",
        isChatFullSize ? "md:pl-0" : "md:pl-3"
      )}
    >
      {/* Chat-panel-adjacent controls: basemap + zoom — desktop only.
          bottom-8 (32px) aligns the stack with the bottom of ChatPanelCompact's
          input card — i.e. its pb + disclaimer height + mt. If that disclaimer's
          spacing changes, this offset must follow. */}
      <div
        className="pointer-events-auto absolute bottom-8 left-2 z-[200] hidden flex-col items-start gap-1 md:flex md:left-(--map-controls-left)"
        style={
          { "--map-controls-left": mapControlsLeft } as React.CSSProperties
        }
      >
        <BasemapSelector
          inline
          currentBasemap={basemapTiles}
          onBasemapChange={setBasemapTiles}
        />
        <div className="overflow-hidden rounded-[4px] bg-white shadow-[0_0_0_2px_rgba(0,0,0,0.1)]">
          <Tooltip content="Zoom in" positioning={{ placement: "right" }}>
            <Button
              aria-label="Zoom in"
              size="icon-sm"
              variant="ghost"
              className="rounded-none bg-white text-black hover:bg-neutral-100"
              onClick={() => mapRef?.getMap().zoomIn()}
            >
              <PlusIcon />
            </Button>
          </Tooltip>
          <div className="h-px bg-black/10" />
          <Tooltip content="Zoom out" positioning={{ placement: "right" }}>
            <Button
              aria-label="Zoom out"
              size="icon-sm"
              variant="ghost"
              className="rounded-none bg-white text-black hover:bg-neutral-100"
              onClick={() => mapRef?.getMap().zoomOut()}
            >
              <MinusIcon />
            </Button>
          </Tooltip>
        </div>
        <ScaleBar mapRef={mapRef} />
      </div>
      {/* Mobile map tools: basemap selector only (area tools live in AreasPanel). */}
      <div className="flex flex-col items-end gap-2 md:hidden">
        <div className="flex items-end gap-2">
          <Button
            variant="secondary"
            size="xs"
            className={cn(
              "pointer-events-all relative bottom-1 z-[500] h-auto flex-col gap-0 px-3 py-1 leading-[0.875rem] text-muted-foreground active:bg-muted",
              showTools ? "bg-muted" : "bg-background"
            )}
            onClick={() => setShowTools((prev) => !prev)}
          >
            {!showTools ? <MapTrifoldIcon /> : <XIcon />}
            Tools
          </Button>
          <BasemapSelector
            currentBasemap={basemapTiles}
            onBasemapChange={setBasemapTiles}
            display={showTools ? "inherit" : "none"}
          />
        </div>
      </div>
    </Wrapper>
  );
}

export default MapAreaControls;
