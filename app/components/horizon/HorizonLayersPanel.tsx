import { useState } from "react";
import { PlusIcon } from "@phosphor-icons/react";
import { Legend } from "@/app/components/legend/Legend";
import { useLegendHook } from "@/app/components/legend/useLegendHook";
import { LegendDatasetsButton } from "@/app/components/legend/LegendDatasetsButton";
import useSidebarStore from "@/app/store/sidebarStore";
import { Button } from "@/src/shared/ui/coss/button";
import { ScrollArea } from "@/src/shared/ui/coss/scroll-area";
import { cn } from "@/src/shared/lib/cn";
import {
  HORIZON_LAYERS_PANEL_WIDTH_PX,
  HORIZON_PANEL_INSET_PX,
  horizonMapCanvasTopPx,
} from "@/src/shared/lib/exploration-layout/horizon-felt-layout";

type LayersTab = "legend" | "list";

export function HorizonLayersPanel() {
  const [tab, setTab] = useState<LayersTab>("legend");
  const { toggleDataCatalog } = useSidebarStore();
  const {
    layers,
    handleLayerAction,
    aois,
    handleRemoveAoi,
    boundary,
    handleRemoveBoundary,
  } = useLegendHook();

  const layerCount =
    layers.length + aois.length + (boundary ? 1 : 0);

  return (
    <aside
      className="pointer-events-auto absolute bottom-4 left-4 z-[1090] flex flex-col overflow-hidden rounded-xl border border-[#E3DFDB] bg-background shadow-[0_8px_24px_rgba(19,23,26,0.12)]"
      style={{
        top: horizonMapCanvasTopPx(),
        width: HORIZON_LAYERS_PANEL_WIDTH_PX,
        left: HORIZON_PANEL_INSET_PX,
      }}
    >
      <div className="border-b border-border px-3 py-2.5">
        <div className="flex gap-0.5 rounded-lg bg-muted p-[3px]">
          {(["legend", "list"] as const).map((key) => (
            <button
              key={key}
              type="button"
              className={cn(
                "flex h-7 flex-1 items-center justify-center rounded-md font-sans text-[13px] font-medium capitalize transition-colors",
                tab === key
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setTab(key)}
            >
              {key === "legend" ? "Legend" : "List"}
            </button>
          ))}
        </div>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="p-2">
          {tab === "legend" ? (
            <Legend
              layers={layers}
              onLayerAction={handleLayerAction}
              aois={aois}
              onRemoveAoi={handleRemoveAoi}
              boundary={boundary}
              onRemoveBoundary={handleRemoveBoundary}
              headerAction={<LegendDatasetsButton />}
            />
          ) : (
            <ul className="m-0 list-none space-y-1 p-0 font-sans text-sm text-foreground">
              {layers.map((layer) => (
                <li
                  key={layer.id}
                  className="rounded-md px-2 py-1.5 hover:bg-muted/80"
                >
                  {layer.title}
                </li>
              ))}
              {layers.length === 0 ? (
                <li className="px-2 py-4 text-center text-muted-foreground">
                  No layers on the map yet.
                </li>
              ) : null}
            </ul>
          )}
        </div>
      </ScrollArea>
      <div className="flex items-center justify-between border-t border-border px-3 py-2.5">
        <Button
          variant="outline"
          size="xs"
          className="h-8 gap-1.5"
          onClick={() => toggleDataCatalog()}
        >
          <PlusIcon size={14} />
          Add Dataset
        </Button>
        <span className="font-mono text-xs text-muted-foreground">
          {layerCount} layers
        </span>
      </div>
    </aside>
  );
}