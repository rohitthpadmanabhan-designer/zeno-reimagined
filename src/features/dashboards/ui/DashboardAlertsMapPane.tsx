import { useState } from "react";
import { ArrowsOutIcon } from "@phosphor-icons/react";

import { Button } from "@/src/shared/ui/coss/button";
import { useTranslation } from "@/src/shared/lib/i18n";

import type { MapAreaAoi, MapWidgetLayer } from "../lib/mapWidgets";
import DashboardMapFullscreenDialog from "./DashboardMapFullscreenDialog";
import DashboardMapWidget from "./DashboardMapWidget";

/**
 * The map pane of the alert list widgets (integrated alerts and fire
 * alerts): the list's layer, already dated to the period the list pane shows. It fills the column the list gives it (beside
 * the table, or stacked under it), has no header of its own, and carries the
 * full-screen control inside the map, top right, as on the map page.
 */
export default function DashboardAlertsMapPane({
  title,
  layer,
  aoi,
}: {
  /** The widget title, for the full-screen dialog. */
  title: string;
  layer: MapWidgetLayer;
  aoi: MapAreaAoi | undefined;
}) {
  const { t } = useTranslation();
  const [fullscreen, setFullscreen] = useState(false);

  return (
    <div className="relative h-full min-w-0">
      <DashboardMapWidget layer={layer} aoi={aoi} stretch />
      <Button
        aria-label={t("dashboards.widget.fullscreen")}
        title={t("dashboards.widget.fullscreen")}
        size="icon-xs"
        variant="outline"
        className="absolute top-[8px] right-[8px] z-[1] bg-white border-[#DDE2F5] text-muted-foreground"
        onClick={() => setFullscreen(true)}
      >
        <ArrowsOutIcon size={16} />
      </Button>
      <DashboardMapFullscreenDialog
        open={fullscreen}
        onOpenChange={setFullscreen}
        title={title}
        layer={layer}
        aoi={aoi}
      />
    </div>
  );
}
