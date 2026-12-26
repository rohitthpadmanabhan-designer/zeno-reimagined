import { useMemo } from "react";
import ChatPanel from "@/app/ChatPanel";
import Map from "@/app/components/Map";
import CatalogPanel from "@/app/components/CatalogPanel";
import AreasPanel from "@/app/components/AreasPanel";
import { InsightsPanel } from "@/src/features/insights-history";
import { HorizonCanvasToolbar } from "@/app/components/horizon/HorizonCanvasToolbar";
import { HorizonLayerInspector } from "@/app/components/horizon/HorizonLayerInspector";
import { HorizonLayersPanel } from "@/app/components/horizon/HorizonLayersPanel";
import { HorizonMapTopBar } from "@/app/components/horizon/HorizonMapTopBar";
import SystemBanner from "@/app/components/SystemBanner";
import { useLegendHook } from "@/app/components/legend/useLegendHook";
import useSidebarStore from "@/app/store/sidebarStore";
import { CATALOG_COLUMN_Z_INDEX } from "@/src/shared/lib/exploration-layout/exploration-layout";
import {
  HORIZON_PANEL_INSET_PX,
  horizonMapCanvasTopPx,
} from "@/src/shared/lib/exploration-layout/horizon-felt-layout";

export function HorizonFeltDesktopLayout({
  holdWhatsNew,
}: {
  holdWhatsNew?: () => boolean;
}) {
  const { horizonAssistantOpen } = useSidebarStore();
  const { layers } = useLegendHook();

  const activeLayerTitle = useMemo(() => {
    const layer = layers[0];
    return layer?.title ?? null;
  }, [layers]);

  return (
    <div className="relative flex h-full min-h-0 w-screen flex-col overflow-hidden bg-zeno-neutral-200">
      <HorizonMapTopBar
        holdWhatsNew={holdWhatsNew}
        layerTitle={activeLayerTitle}
      />
      <SystemBanner dismissible />
      <div className="relative min-h-0 flex-1">
        <Map hideDesktopLegend />
        <HorizonLayersPanel />
        <HorizonLayerInspector />
        <HorizonCanvasToolbar />
        <div
          className="pointer-events-none absolute inset-y-0 left-0 hidden md:block"
          style={{ zIndex: CATALOG_COLUMN_Z_INDEX }}
        >
          <CatalogPanel />
          <AreasPanel />
          <InsightsPanel />
        </div>
        {horizonAssistantOpen ? (
          <div
            className="pointer-events-none absolute bottom-4 z-[1100] flex flex-col"
            style={{
              top: horizonMapCanvasTopPx(),
              right: HORIZON_PANEL_INSET_PX,
            }}
          >
            <div className="pointer-events-auto flex h-full min-h-0 w-[428px] max-w-[calc(100vw-32px)] flex-col">
              <ChatPanel />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}