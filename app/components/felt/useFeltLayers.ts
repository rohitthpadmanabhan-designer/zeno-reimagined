import type { ReactNode } from "react";
import useMapStore from "@/app/store/mapStore";
import { isAreaLayer, type Layer } from "@/app/store/layerManagerSlice";
import {
  DATASET_CARDS,
  DATASET_CATEGORY_LABELS,
  type DatasetCardConfig,
} from "@/app/constants/datasets";
import {
  isImageryGroup,
  type LegendParam,
} from "@/app/components/legend/types";
import {
  BOUNDARY_LEGEND_ID,
  useLegendHook,
} from "@/app/components/legend/useLegendHook";

export interface FeltLayerRow {
  id: string;
  title: string;
  /** Swatch colour, from the dataset legend. */
  color: string;
  /** Section the row sorts under in the Legend view. */
  group: string;
  description?: ReactNode;
  params: LegendParam[];
  symbology?: ReactNode;
  /** 0–1 */
  opacity: number;
  visible: boolean;
  /** False for entries with no map-manager layer (imagery group, boundary). */
  canToggle: boolean;
  card?: DatasetCardConfig;
  layer?: Layer;
}

export interface FeltAreaRow {
  id: string;
  name: string;
  kind: "aoi" | "boundary";
}

function swatchFor(card?: DatasetCardConfig, layerName?: string): string {
  const legend =
    card?.layers?.find((l) => l.name === layerName)?.legend ?? card?.legend;
  return legend?.items?.[0]?.color ?? legend?.color ?? "#9A9AA2";
}

function groupFor(card?: DatasetCardConfig): string {
  const id = card?.categories?.[0];
  return id ? DATASET_CATEGORY_LABELS[id] : "Layers";
}

/**
 * The map's layers as workspace rows: the legend's entries (titles, chips,
 * symbology) joined with the layer manager's state (visibility, opacity), plus
 * the area layers as their own rows.
 */
export function useFeltLayers() {
  const legend = useLegendHook();
  const managed = useMapStore((s) => s.layers);
  const setLayerVisibility = useMapStore((s) => s.setLayerVisibility);

  const rows: FeltLayerRow[] = legend.layers.map((entry) => {
    if (isImageryGroup(entry)) {
      return {
        id: entry.id,
        title: entry.title,
        color: "#6B7280",
        group: "Imagery",
        description: entry.subtitle,
        params: entry.params,
        opacity: entry.opacity / 100,
        visible: true,
        canToggle: false,
      };
    }
    const layer = managed.find((l) => l.id === entry.id);
    const card = layer
      ? DATASET_CARDS.find((d) => d.dataset_id === layer.datasetId)
      : undefined;
    return {
      id: entry.id,
      title: entry.title,
      color: swatchFor(card, layer?.name),
      group: entry.id === BOUNDARY_LEGEND_ID ? "Boundaries" : groupFor(card),
      description: entry.children,
      params: entry.params ?? [],
      symbology: entry.symbology,
      opacity: layer?.opacity ?? entry.opacity / 100,
      visible: layer?.visible ?? true,
      canToggle: !!layer,
      card,
      layer,
    };
  });

  const areas: FeltAreaRow[] = [
    ...legend.aois.map((a) => ({
      id: a.layerId,
      name: a.name,
      kind: "aoi" as const,
    })),
    ...(legend.boundary
      ? [
          {
            id: BOUNDARY_LEGEND_ID,
            name: legend.boundary.title,
            kind: "boundary" as const,
          },
        ]
      : []),
  ];

  const removeArea = (row: FeltAreaRow) =>
    row.kind === "boundary"
      ? legend.handleRemoveBoundary()
      : legend.handleRemoveAoi(row.id);

  const areaLayerCount = managed.filter(isAreaLayer).length;

  return {
    rows,
    areas,
    areaLayerCount,
    onLayerAction: legend.handleLayerAction,
    setVisible: (id: string, visible: boolean) =>
      setLayerVisibility(id, visible),
    removeArea,
  };
}
