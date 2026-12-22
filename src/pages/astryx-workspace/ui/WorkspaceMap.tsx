import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import "@/src/shared/lib/maplibre/maplibre-worker";
import { SAMPLE_ZONE_GEOJSON } from "../model/workspace-data";

const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

export function WorkspaceMap() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = new maplibregl.Map({
      container,
      style: MAP_STYLE,
      center: [80.218, 12.979],
      zoom: 13.2,
      cooperativeGestures: true,
      attributionControl: { compact: true },
    });

    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "bottom-right"
    );

    map.on("load", () => {
      map.addSource("sample-zones", {
        type: "geojson",
        data: SAMPLE_ZONE_GEOJSON,
      });
      map.addLayer({
        id: "sample-zones-fill",
        type: "fill",
        source: "sample-zones",
        paint: {
          "fill-color": "#00DCA7",
          "fill-opacity": 0.28,
        },
      });
      map.addLayer({
        id: "sample-zones-line",
        type: "line",
        source: "sample-zones",
        paint: {
          "line-color": "#CAD470",
          "line-width": 2.5,
        },
      });
    });

    const resize = () => map.resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);

    return () => {
      observer.disconnect();
      map.remove();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="astryx-workspace-map"
      role="application"
      aria-label="Sample flood-zone map"
    />
  );
}
