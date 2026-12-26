import { ChartBarIcon } from "@phosphor-icons/react";

import WidgetMessage from "@/app/components/WidgetMessage";
import type { InsightWidget } from "@/src/entities/insight";
import type { MapAreaAoi, MapWidgetLayer } from "../lib/mapWidgets";
import DashboardMapWidget from "./DashboardMapWidget";

/**
 * What a dashboard widget shows under its title: the insight chart card, the
 * map, or placeholder copy when there is nothing to render. Shared by the
 * interactive card (`DashboardWidgetCard`) and the export's document
 * (`DashboardWidgetDocument`), so a new kind of body is added once.
 */
export default function DashboardWidgetBody({
  card,
  map,
  aoi,
  viewportBbox,
  placeholder,
  isDouble,
  print = false,
}: {
  /** The insight card to render; absent for a map or placeholder cell. */
  card?: InsightWidget;
  /** The map layer to render for `widget_type: "map"` cells. */
  map?: MapWidgetLayer;
  /** The dashboard's area — outline, label + viewport fit for map cells. */
  aoi?: MapAreaAoi;
  /** Reserved `config.viewport` bbox override for map cells. */
  viewportBbox?: [number, number, number, number];
  /** Placeholder copy instead of any content (unsupported type / hidden insight). */
  placeholder?: string;
  isDouble: boolean;
  /** The export rendering (see `DashboardWidgetsGrid`). */
  print?: boolean;
}) {
  if (placeholder) {
    return (
      <div className="flex-1 min-h-[160px] flex items-center justify-center flex-col gap-2 text-muted-foreground px-6 text-center">
        <ChartBarIcon size={24} />
        <p className="text-sm">{placeholder}</p>
      </div>
    );
  }

  const body = map ? (
    <DashboardMapWidget
      layer={map}
      aoi={aoi}
      bboxOverride={viewportBbox}
      tall={isDouble}
      print={print}
    />
  ) : (
    card && (
      <WidgetMessage
        widget={card}
        inWorkspace
        fullWidth={isDouble}
        print={print}
      />
    )
  );

  // The card insets its body from the shell; the document has no shell.
  return print ? (
    body
  ) : (
    <div className="px-[8px] pb-[8px] flex-1 min-w-0">{body}</div>
  );
}
