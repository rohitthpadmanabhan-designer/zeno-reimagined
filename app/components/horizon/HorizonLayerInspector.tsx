import { useMemo, useState } from "react";
import { XIcon } from "@phosphor-icons/react";
import { useLegendHook } from "@/app/components/legend/useLegendHook";
import type { LayerActionHandler } from "@/app/components/legend/types";
import useSidebarStore from "@/app/store/sidebarStore";
import { Button } from "@/src/shared/ui/coss/button";
import { Input } from "@/src/shared/ui/coss/input";
import { ScrollArea } from "@/src/shared/ui/coss/scroll-area";
import { Slider } from "@/src/shared/ui/coss/slider";
import { Switch } from "@/src/shared/ui/coss/switch";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/src/shared/ui/coss/tabs";
import { cn } from "@/src/shared/lib/cn";
import {
  HORIZON_INSPECTOR_PANEL_WIDTH_PX,
  HORIZON_PANEL_INSET_PX,
  horizonMapCanvasTopPx,
} from "@/src/shared/lib/exploration-layout/horizon-felt-layout";

function InspectorRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[46px] items-center gap-3 px-[22px]">
      <div className="w-[100px] shrink-0 text-[15px] leading-[21px] text-zeno-neutral-500">
        {label}
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function HorizonLayerInspector() {
  const { horizonInspectorOpen, setHorizonInspectorOpen } = useSidebarStore();
  const { layers, handleLayerAction } = useLegendHook();
  const [legendVisible, setLegendVisible] = useState(true);

  const activeLayer = useMemo(() => {
    const visible = layers[0];
    return visible ?? null;
  }, [layers]);

  if (!horizonInspectorOpen || !activeLayer) {
    return null;
  }

  const title = activeLayer.title;

  return (
    <aside
      className="pointer-events-auto absolute bottom-4 z-[1090] flex flex-col overflow-hidden rounded-xl border border-border bg-background shadow-[0_1px_1px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.08)]"
      style={{
        top: horizonMapCanvasTopPx(),
        width: HORIZON_INSPECTOR_PANEL_WIDTH_PX,
        right: HORIZON_PANEL_INSET_PX,
      }}
    >
      <div className="flex items-start justify-between gap-2 px-[22px] pb-2 pt-[18px]">
        <h2 className="m-0 font-sans text-xl font-semibold leading-[26px] text-zeno-neutral-800">
          {title}
        </h2>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 shrink-0 rounded-lg"
          onClick={() => setHorizonInspectorOpen(false)}
          aria-label="Close inspector"
        >
          <XIcon size={20} />
        </Button>
      </div>

      <Tabs defaultValue="style" className="flex min-h-0 flex-1 flex-col">
        <TabsList
          variant="underline"
          className="h-auto w-full justify-start gap-[22px] border-b border-border px-[22px] pt-1.5"
        >
          {(["style", "filter", "components", "data"] as const).map((tab) => (
            <TabsTab
              key={tab}
              value={tab}
              className={cn(
                "px-0 pb-3 pt-0 font-sans text-base capitalize",
                tab === "style" ? "font-semibold" : "font-normal text-zeno-neutral-500"
              )}
            >
              {tab}
            </TabsTab>
          ))}
        </TabsList>
        <TabsPanel value="style" className="min-h-0 flex-1">
          <ScrollArea className="h-full max-h-[calc(100vh-220px)]">
            <p className="px-[22px] pb-2 pt-4 font-sans text-base font-semibold text-zeno-neutral-800">
              General
            </p>
            <InspectorRow label="Type">
              <span className="font-sans text-[15px] font-medium text-zeno-neutral-800">
                Simple
              </span>
            </InspectorRow>
            <InspectorRow label="Colour">
              <span className="font-sans text-[15px] font-medium text-zeno-neutral-800">
                Simple
              </span>
            </InspectorRow>
            <InspectorRow label="Opacity">
              <OpacityControl
                value={activeLayer.opacity}
                layerId={activeLayer.id}
                onLayerAction={handleLayerAction}
              />
            </InspectorRow>
            <p className="px-[22px] pb-2 pt-4 font-sans text-base font-semibold text-zeno-neutral-800">
              Legend
            </p>
            <InspectorRow label="Show">
              <Switch
                checked={legendVisible}
                onCheckedChange={setLegendVisible}
              />
            </InspectorRow>
            <InspectorRow label="Display">
              <span className="font-sans text-[15px] font-medium text-zeno-neutral-800">
                Standard
              </span>
            </InspectorRow>
            <InspectorRow label="Caption">
              <Input
                placeholder="Add a caption…"
                className="h-9 max-w-[250px] text-[15px]"
              />
            </InspectorRow>
            <p className="px-[22px] pb-2 pt-4 font-sans text-base font-semibold text-zeno-neutral-800">
              Interaction
            </p>
            <InspectorRow label="Show">
              <span className="font-sans text-[15px] font-medium text-zeno-neutral-800">
                On click
              </span>
            </InspectorRow>
            <InspectorRow label="Type">
              <span className="font-sans text-[15px] font-medium text-zeno-neutral-800">
                Popup
              </span>
            </InspectorRow>
            <InspectorRow label="Contents">
              <span className="font-sans text-[15px] font-medium text-zeno-neutral-800">
                Table
              </span>
            </InspectorRow>
          </ScrollArea>
        </TabsPanel>
        <TabsPanel value="filter" className="p-6 text-sm text-muted-foreground">
          Filters for this layer are not available in preview.
        </TabsPanel>
        <TabsPanel
          value="components"
          className="p-6 text-sm text-muted-foreground"
        >
          Components for this layer are not available in preview.
        </TabsPanel>
        <TabsPanel value="data" className="p-6 text-sm text-muted-foreground">
          Data source details are not available in preview.
        </TabsPanel>
      </Tabs>
    </aside>
  );
}

function OpacityControl({
  value,
  layerId,
  onLayerAction,
}: {
  value: number;
  layerId: string;
  onLayerAction: LayerActionHandler;
}) {
  return (
    <div className="flex flex-1 items-center gap-3">
      <Slider
        className="flex-1"
        value={[value]}
        min={0}
        max={100}
        onValueChange={(v) => {
          const next = Array.isArray(v) ? v[0] : v;
          const opacity = typeof next === "number" ? next : value;
          onLayerAction({
            action: "opacity",
            payload: { id: layerId, opacity },
          });
        }}
      />
      <span className="w-[52px] shrink-0 text-right font-mono text-[13px] text-zeno-neutral-800">
        {Math.round(value)}%
      </span>
    </div>
  );
}