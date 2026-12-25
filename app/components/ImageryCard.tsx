import { InfoIcon } from "@phosphor-icons/react";
import { InfoCard } from "@/src/shared/ui/InfoCard";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/src/shared/ui/coss/popover";
import { useLocale } from "@/src/shared/lib/i18n";
import { SceneThumbnail } from "@/src/features/imagery";
import useMapStore from "@/app/store/mapStore";
import type { Layer } from "@/app/store/layerManagerSlice";
import {
  IMAGERY_LAYER_NAME,
  imageryCardDescription,
  imageryLayerId,
  imageryLegendInfo,
  sentinel2Scenes,
  toImageryMeta,
  type ImageryCardData,
} from "@/app/utils/imagery";

export type ImageryCardProps = {
  imagery: ImageryCardData;
};

/**
 * Chat data card for a show_imagery capture.
 */
export function ImageryCard({ imagery }: ImageryCardProps) {
  // Re-renders on a locale change, so the status caption is worded anew.
  useLocale();
  const layer = useMapStore((s) =>
    shownCapture(s.layers, imageryLayerId(imagery.mosaic_id))
  );
  const meta = layer?.imagery ?? toImageryMeta(imagery);
  const status = layer?.sentinel2?.status;
  const tileThumbnail = !layer?.sentinel2 ? imagery.thumbnail_url : undefined;

  // Client-rendered imagery: the best scene cropped to the area. Tiler
  // imagery: one tile of the mosaic. Otherwise the imagery placeholder.
  const thumbnail = (
    <SceneThumbnail
      scenes={layer?.sentinel2 ? sentinel2Scenes(layer.sentinel2) : []}
      bounds={layer?.bounds}
      src={tileThumbnail}
      size={80}
    />
  );

  const infoAction = (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            className="cursor-pointer text-[#656E7B]"
            aria-label="Satellite imagery info"
          >
            <InfoIcon size={16} />
          </button>
        }
      />
      <PopoverPopup className="max-w-xs p-3 text-sm">
        <p className="font-medium">Satellite imagery</p>
        <p className="my-4 text-muted-foreground">{imageryLegendInfo(meta)}</p>
      </PopoverPopup>
    </Popover>
  );

  return (
    <InfoCard
      thumbnail={thumbnail}
      thumbnailBg="#0F1B24"
      typeLabel="DATA"
      typeLabelColor="#1AA915"
      title={IMAGERY_LAYER_NAME}
      description={imageryCardDescription(meta, status)}
      titleActions={infoAction}
    />
  );
}

/** The areas a capture covers, as one comparable key. */
const areaKey = (layer: Layer) =>
  (layer.sentinel2?.request.aois ?? [])
    .map((a) => `${a.source}:${a.srcId}`)
    .sort()
    .join("|");

/**
 * The capture a card shows: its own, unless its search found no imagery and
 * the user has since made a newer capture of the same area that has some
 * (a legend quick fix or Edit, which add no card of their own). Newer
 * captures sit above older ones in the layer list (promoteImageryLayer).
 */
function shownCapture(layers: Layer[], ownId: string): Layer | undefined {
  const ownIndex = layers.findIndex((l) => l.id === ownId);
  const own = layers[ownIndex];
  if (!own?.sentinel2 || own.sentinel2.status === "ok") return own;
  if (own.sentinel2.status === "searching") return own;
  const key = areaKey(own);
  const newer = layers
    .slice(0, ownIndex)
    .find(
      (l) =>
        l.sentinel2?.status === "ok" &&
        l.sentinel2.scenes.length > 0 &&
        areaKey(l) === key
    );
  return newer ?? own;
}
