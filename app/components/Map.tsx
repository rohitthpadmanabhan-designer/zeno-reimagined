import "maplibre-gl/dist/maplibre-gl.css";
import "@/src/shared/lib/maplibre/maplibre-worker";
import MapGl, {
  AttributionControl,
  Layer,
  Source,
  MapRef,
} from "react-map-gl/maplibre";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { registerPrimaryForestProtocol } from "@/src/shared/lib/maplibre/primary-forest-tile-protocol";
import { ListDashesIcon, PlusIcon, XIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import { Spinner } from "@/src/shared/ui/coss/spinner";
import { cn } from "@/src/shared/lib/cn";
import { useMediaQuery } from "@/src/shared/lib/hooks/use-media-query";
import useMapStore from "@/app/store/mapStore";
import useCookieStore from "@/app/store/cookieStore";
import { URLS } from "@/src/shared/config/urls";
import MapAreaControls from "./MapAreaControls";
import { basemapOptions } from "./map/BasemapSelector";
import DynamicTileLayers, {
  RASTER_TOP_SENTINEL_ID,
} from "./map/layers/DynamicTileLayers";
import VectorDataLayers from "./map/layers/VectorDataLayers";
import ClientImageryLayers, {
  IMAGERY_SENTINEL_ID,
} from "./map/layers/ClientImageryLayers";
import { ImageryAnchor } from "@/src/features/imagery";
import AoiVectorTileLayers from "./map/layers/AoiVectorTileLayers";
import SelectAreaLayer from "./map/layers/select-area-layer";
import { useLegendHook } from "@/app/components/legend/useLegendHook";
import GeoJsonLayers from "./map/layers/GeoJsonLayers";
import PendingDrawArea from "./map/layers/PendingDrawArea";
import { Legend } from "@/app/components/legend/Legend";
import InsightWorkspace from "./InsightWorkspace";
import DisclaimerPanel from "./DisclaimerPanel";
import useInsightStore from "@/app/store/insightStore";
import useChatStore from "@/app/store/chatStore";
import { buildBasemapTileUrl } from "@/src/shared/lib/maplibre/basemap-tile-url";
import DebugToastsPanel from "@/app/components/DebugToastsPanel";
import { MAP_LEGEND_ATTR } from "@/src/shared/lib/exploration-layout/exploration-layout";
import { ImageryZoomHint } from "./map/ImageryZoomHint";

const MAPBOX_ACCESS_TOKEN = import.meta.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;

function Map({
  disableMapAreaControls,
  legendHeaderAction,
  hideDesktopLegend,
}: {
  disableMapAreaControls?: boolean;
  /** Rendered in the legend header beside the collapse caret. */
  legendHeaderAction?: ReactNode;
  /** Horizon Felt shell renders legend in the left dock instead. */
  hideDesktopLegend?: boolean;
}) {
  const mapRef = useRef<MapRef>(null);
  const [mapCenter, setMapCenter] = useState([0, 0]);
  const [showLegend, setShowLegend] = useState(false);
  const [basemapTiles, setBasemapTiles] = useState(
    "devseed/cmazl5ws500bz01scaa27dqi4"
  );
  const { setMapRef, initializeTerraDraw } = useMapStore();
  useEffect(() => {
    registerPrimaryForestProtocol();
  }, []);
  const {
    layers,
    handleLayerAction,
    aois,
    handleRemoveAoi,
    boundary,
    handleRemoveBoundary,
  } = useLegendHook();
  const basemapTheme =
    basemapOptions.find((o) => o.tileUrl === basemapTiles)?.theme ?? "light";
  const hasInsights = useInsightStore((s) => s.insights.length > 0);
  // Also mount while an insight is being generated so the workspace can show
  // its skeleton on a first analysis (before any insight exists). isLoading
  // covers the generative request window; isGeneratingInsight covers both
  // flows (incl. the non-generative direct flow, which sets it in useAnalysis).
  const isLoading = useChatStore((s) => s.isLoading);
  const isGeneratingInsight = useChatStore((s) => s.isGeneratingInsight);
  const consentStatus = useCookieStore((s) => s.consentStatus);
  const openPreferences = useCookieStore((s) => s.openPreferences);
  // Desktop shows attribution in the custom footer row (hidden below md).
  // Mobile has no footer, so mount MapLibre's compact control there instead.
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const isMobile = !isDesktop;
  const onMapLoad = () => {
    if (mapRef.current) {
      const map = mapRef.current.getMap();
      setMapCenter([map.getCenter().lng, map.getCenter().lat]);
      // Set the map ref in the store for other components to use
      setMapRef(mapRef.current);

      initializeTerraDraw(map);
    }
  };

  // Update map center when map moves
  const onMapMove = () => {
    if (mapRef.current) {
      const map = mapRef.current.getMap();
      setMapCenter([map.getCenter().lng, map.getCenter().lat]);
    }
  };

  return (
    <div
      className={cn(
        "relative h-full overflow-hidden [grid-area:map]",
        mapRef.current ? "bg-transparent" : "bg-[var(--zeno-neutral-200)]",
        "dark:[&_.maplibregl-ctrl.maplibregl-ctrl-attrib]:bg-black/40 dark:[&_.maplibregl-ctrl.maplibregl-ctrl-attrib_a]:text-foreground",
        "dark:[&_.maplibregl-ctrl-group]:bg-background dark:[&_.maplibregl-ctrl-group]:text-foreground dark:[&_.maplibregl-ctrl-group]:shadow-lg",
        "dark:[&_.maplibregl-ctrl-group_button+button]:border-border dark:[&_.maplibregl-ctrl-group_button:not(:disabled):hover]:bg-muted dark:[&_.maplibregl-ctrl-group_button:not(:disabled):hover]:text-foreground",
        "dark:[&_.maplibregl-ctrl-group_button_.maplibregl-ctrl-icon]:invert",
        "[&_.maplibregl-ctrl-attrib.maplibregl-compact]:mb-6 [&_.maplibregl-ctrl-attrib.maplibregl-compact]:opacity-80 [&_.maplibregl-ctrl-attrib.maplibregl-compact]:transition-opacity [&_.maplibregl-ctrl-attrib.maplibregl-compact]:duration-150 [&_.maplibregl-ctrl-attrib.maplibregl-compact:hover]:opacity-100",
        "[&_.maplibregl-ctrl-bottom-right]:mb-[3.5rem] md:[&_.maplibregl-ctrl-bottom-right]:mb-0"
      )}
    >
      {!mapRef.current && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Spinner className="size-10 border-4 text-primary" />
        </div>
      )}
      <MapGl
        ref={mapRef}
        style={{ width: "100%", height: "100%" }}
        minZoom={2}
        initialViewState={{
          longitude: -10,
          latitude: 15,
          zoom: 2,
        }}
        onLoad={onMapLoad}
        onMove={onMapMove}
        attributionControl={false}
      >
        {isMobile && (
          <AttributionControl
            compact
            position="bottom-right"
            customAttribution="Background tiles: © OpenStreetMap contributors"
          />
        )}
        <Source
          id="background"
          type="raster"
          tiles={[
            buildBasemapTileUrl(
              basemapTiles,
              MAPBOX_ACCESS_TOKEN,
              window.devicePixelRatio
            ),
          ]}
        >
          <Layer id="background-tiles" type="raster" />
        </Source>
        {(layers.length > 0 || aois.length > 0 || !!boundary) && (
          <Button
            variant="secondary"
            size="xs"
            key="legendButton"
            className={cn(
              "pointer-events-all absolute right-3 bottom-6 z-[500] h-auto flex-col gap-0 px-3 py-1 font-sans leading-[0.875rem] text-muted-foreground active:bg-muted md:hidden",
              showLegend ? "bg-muted" : "bg-background"
            )}
            onClick={() => setShowLegend((prev) => !prev)}
          >
            {!showLegend ? <ListDashesIcon /> : <XIcon />}
            Legend
          </Button>
        )}
        {/* Top-left overlay: disclaimer panel */}
        <div className="pointer-events-all absolute top-2 left-3 z-[400] hidden w-[calc(100%-2rem)] max-w-[400px] md:block">
          <DisclaimerPanel />
        </div>
        {/* Right overlay column: insight panel (top, scrollable) + imagery zoom
            hint + legend (bottom). The hint's width math assumes this
            column's 420px width and right-3 (ImageryZoomHint.tsx).
            Base: spans the viewport (a fixed 420px would overhang narrow phones)
            and starts below the floating hamburger + header pill. */}
        <div className="pointer-events-none absolute top-16 right-3 bottom-[4.5rem] left-3 z-[400] flex flex-col gap-2 md:top-4 md:bottom-7 md:left-auto md:w-[420px]">
          {(hasInsights || isLoading || isGeneratingInsight) && (
            <InsightWorkspace />
          )}
          {/* Spacer: pushes legend to the bottom */}
          <div className="min-h-0 flex-1" />
          <ImageryZoomHint />
          <div
            className={cn(
              "shrink-0 md:block",
              showLegend ? "block" : "hidden",
              hideDesktopLegend && "md:hidden"
            )}
            {...{ [MAP_LEGEND_ATTR]: "" }}
          >
            {/* Debug panel floats just left of this column, bottom-aligned.
                Desktop-only: on mobile the column spans the viewport, so
                "left of the column" is off-screen. */}
            <div className="pointer-events-all absolute right-[calc(100%+0.5rem)] bottom-0 hidden md:block">
              <DebugToastsPanel />
            </div>
            <Legend
              layers={layers}
              onLayerAction={handleLayerAction}
              aois={aois}
              onRemoveAoi={handleRemoveAoi}
              boundary={boundary}
              onRemoveBoundary={handleRemoveBoundary}
              headerAction={legendHeaderAction}
            />
          </div>
        </div>
        {/* Anchor for client-rendered imagery (deck.gl): mounted before the
            raster-top sentinel, so every raster layer sits above it. */}
        <ImageryAnchor id={IMAGERY_SENTINEL_ID} />
        {/* Sentinel layer: caps raster layers below AOI/GeoJSON outlines.
            Must be added before DynamicTileLayers so the sentinel exists
            when the topmost raster layer references it as beforeId. */}
        <Source
          id="raster-top-sentinel-source"
          type="geojson"
          data={{ type: "FeatureCollection", features: [] }}
        >
          <Layer id={RASTER_TOP_SENTINEL_ID} type="line" paint={{}} />
        </Source>
        <DynamicTileLayers />
        <ClientImageryLayers />
        <VectorDataLayers />
        <AoiVectorTileLayers basemapTheme={basemapTheme} />
        <GeoJsonLayers basemapTheme={basemapTheme} />
        <PendingDrawArea basemapTheme={basemapTheme} />
        <SelectAreaLayer />

        {!disableMapAreaControls && (
          <MapAreaControls
            basemapTiles={basemapTiles}
            setBasemapTiles={setBasemapTiles}
          />
        )}

        <div className="pointer-events-none absolute inset-0 hidden items-center justify-center text-sm opacity-[0.375] md:flex">
          <PlusIcon />
        </div>
        <div className="absolute right-3 bottom-0 hidden items-center gap-2 bg-transparent px-2 py-1 text-[0.675rem] text-gray-500 md:flex">
          {consentStatus !== "pending" && (
            <button
              type="button"
              onClick={openPreferences}
              className="cursor-pointer border-none bg-transparent p-0 font-inherit text-[length:inherit] leading-[inherit] text-muted-foreground underline"
            >
              Cookie Policy
            </button>
          )}
          <a
            href={URLS.privacyPolicy}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground underline"
          >
            Privacy Policy
          </a>
          <a
            href={URLS.aiPrivacyPolicy}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground underline"
          >
            AI Privacy Policy
          </a>
          <a
            href={URLS.termsOfUse}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground underline"
          >
            Terms of Use
          </a>
          <a
            href={URLS.aiTermsOfUse}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground underline"
          >
            AI Terms of Use
          </a>
          <code className="ml-2 bg-transparent p-0 font-mono text-[0.625rem] text-muted-foreground">
            lat, lon: {mapCenter[1].toFixed(3)}, {mapCenter[0].toFixed(3)}
          </code>
          <span className="ml-2">
            Background tiles: ©{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="text-inherit"
            >
              OpenStreetMap contributors
            </a>
          </span>
        </div>
      </MapGl>
    </div>
  );
}

export default Map;
