import {
  Dialog,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from "@/src/shared/ui/coss/dialog";
import type { MapAreaAoi, MapWidgetLayer } from "../lib/mapWidgets";
import DashboardMapWidget from "./DashboardMapWidget";

/**
 * A dashboard map at full screen: the same layer and area as the card it
 * came from, in a cover dialog that allows scroll-zoom. Shared by the map
 * widget card and the alerts widget's map pane, so the two full-screen
 * views cannot drift apart.
 *
 * Lazily mounted and unmounted on close, so a second MapLibre instance
 * exists only while the dialog is open.
 */
export default function DashboardMapFullscreenDialog({
  open,
  onOpenChange,
  title,
  layer,
  aoi,
  bboxOverride,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  layer: MapWidgetLayer;
  /** The dashboard's (single) area — outline, label + default viewport fit. */
  aoi: MapAreaAoi | undefined;
  bboxOverride?: [number, number, number, number];
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPopup className="max-w-[calc(100vw-2rem)] w-full h-[calc(100vh-2rem)] p-4 flex flex-col">
        <DialogHeader className="px-0 pt-0 pb-3">
          <DialogTitle className="text-base font-medium">{title}</DialogTitle>
        </DialogHeader>
        <div className="flex-1 min-h-0">
          <DashboardMapWidget
            layer={layer}
            aoi={aoi}
            bboxOverride={bboxOverride}
            fill
          />
        </div>
      </DialogPopup>
    </Dialog>
  );
}
