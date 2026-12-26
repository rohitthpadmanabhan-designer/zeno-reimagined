import useMapStore from "@/app/store/mapStore";
import useFeltStore from "@/app/components/felt/feltStore";
import VectorAreasLayer from "./VectorAreasLayer";

function SelectAreaLayer() {
  const { selectAreaLayer, isDrawingMode } = useMapStore();
  const pointAskActive = useFeltStore((s) => s.pointAskActive);

  // While drawing a custom area, the AOI select layer's click/hover handlers
  // would hijack map clicks — a click meant to place a polygon vertex would
  // also select an admin area. Deactivate the layer for the duration of
  // drawing; it re-mounts (with the previously selected layer intact) once
  // drawing ends.
  if (!selectAreaLayer || isDrawingMode || pointAskActive) return null;

  return <VectorAreasLayer layerId={selectAreaLayer} />;
}

export default SelectAreaLayer;
