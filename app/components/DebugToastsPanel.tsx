import { useState } from "react";
import { useSearchParams, Link as NextLink } from "@/src/shared/lib/router";
import {
  BugIcon,
  CaretDownIcon,
  CaretUpIcon,
  ChartBarIcon,
  UserPlusIcon,
  XIcon,
} from "@phosphor-icons/react";
import { cn } from "@/src/shared/lib/cn";
import { Button } from "@/src/shared/ui/coss/button";
import {
  showApiError,
  showError,
  showServiceUnavailableError,
} from "@/src/shared/lib/notify/error-handler";
import { toaster } from "@/src/shared/ui/toaster";
import { pickAoiTool } from "@/app/store/chat-tools/pickAoi";
import { pickDatasetTool } from "@/app/store/chat-tools/pickDataset";
import type { DatasetInfo } from "@/src/entities/dataset";
import useMapStore from "@/app/store/mapStore";
import useChatStore from "@/app/store/chatStore";
import { getToolErrorMessage } from "@/app/lib/tool-display";

const GLOBAL_LAYER_ID = "Global Layer";

// Dev-only mocks — exercise the full pick_dataset → map layer pipeline without
// the backend. Both use an existing DATASET_CARDS entry so the legend renders
// correctly.
const MOCK_VECTOR_DATASET: DatasetInfo = {
  dataset_id: 10,
  dataset_name: "Tree cover loss due to fires",
  tile_url:
    "https://tiles.globalforestwatch.org/umd_tree_cover_loss_from_fires/latest/dynamic/{z}/{x}/{y}.png?tree_cover_density_threshold=30&render_type=true_color",
  context_layer: "intact_forest",
  context_layers: [
    {
      name: "intact_forest",
      tile_url:
        "https://tiles.globalforestwatch.org/ifl_intact_forest_landscapes/v2021/default/{z}/{x}/{y}.pbf",
      source_layer: "ifl_intact_forest_landscapes",
    },
  ],
  reason:
    "Dev-only mock: vector (MVT) IFL context layer rendered beneath Tree Cover Loss due to fires.",
};

// Raster version of the same IFL layer — lets you compare MVT vs raster side-by-side.
const MOCK_RASTER_IFL_DATASET: DatasetInfo = {
  dataset_id: 10,
  dataset_name: "Tree cover loss due to fires",
  tile_url:
    "https://tiles.globalforestwatch.org/umd_tree_cover_loss_from_fires/latest/dynamic/{z}/{x}/{y}.png?tree_cover_density_threshold=30&render_type=true_color",
  context_layer: "intact_forest",
  context_layers: [
    {
      name: "intact_forest",
      tile_url:
        "https://tiles.globalforestwatch.org/ifl_intact_forest_landscapes/v2025/default/{z}/{x}/{y}.png",
    },
  ],
  reason:
    "Dev-only mock: raster IFL context layer rendered beneath Tree Cover Loss due to fires.",
};

const MOCK_RASTER_PRIMARY_FOREST_DATASET: DatasetInfo = {
  dataset_id: 10,
  dataset_name: "Tree cover loss due to fires",
  tile_url:
    "https://tiles.globalforestwatch.org/umd_tree_cover_loss_from_fires/latest/dynamic/{z}/{x}/{y}.png?tree_cover_density_threshold=30&render_type=true_color",
  context_layer: "primary_forest",
  context_layers: [
    {
      name: "primary_forest",
      tile_url:
        "https://tiles.globalforestwatch.org/umd_regional_primary_forest_2001/v201901/uint16/{z}/{x}/{y}.png",
    },
  ],
  reason:
    "Dev-only mock: raster Primary Forests context layer rendered beneath Tree Cover Loss due to fires.",
};

const TOOL_ERROR_OPTIONS: Array<{ name: string; label: string }> = [
  { name: "generate_insights", label: "Insights" },
  { name: "pick_aoi", label: "AOI" },
  { name: "pick_dataset", label: "Dataset" },
  { name: "pull_data", label: "Data" },
  { name: "unknown_tool", label: "Unknown" },
];

const TOAST_TRIGGERS = [
  { label: "Warning", type: "warning" },
  { label: "Success", type: "success" },
  { label: "Info", type: "info" },
] as const;

/** As a download does: the same toast turns into "Saved" in place. */
function showLoadingToast() {
  const id = toaster.create({
    title: "Preparing a file",
    description: "The file saves when it is ready.",
    type: "loading",
    // The action trigger closes the toast after its onClick.
    action: { label: "Cancel", onClick: () => {} },
  });
  setTimeout(() => {
    // update() creates the toast again if Cancel or Escape closed it.
    if (!toaster.isVisible(id)) return;
    toaster.update(id, {
      type: "success",
      title: "Saved the file",
      description: undefined,
      action: undefined,
      duration: 3000,
    });
  }, 2000);
}

function DebugToastsPanel({ enabled }: { enabled?: boolean }) {
  const params = useSearchParams();
  const active =
    enabled ??
    (import.meta.env.NEXT_PUBLIC_ENABLE_DEBUG_TOOLS === "true" ||
      params?.get("debug") === "1");
  const [dismissed, setDismissed] = useState(false);
  const [collapsed, setCollapsed] = useState(true);
  const layers = useMapStore((s) => s.layers);
  const removeLayer = useMapStore((s) => s.removeLayer);
  const addMessage = useChatStore((s) => s.addMessage);

  const globalLayerActive = layers.some((l) => l.id === GLOBAL_LAYER_ID);

  const triggerToolError = (toolName: string) => {
    addMessage({
      type: "warning",
      message: getToolErrorMessage(toolName),
      timestamp: new Date().toISOString(),
    });
  };

  const handleToggleGlobalLayer = () => {
    if (globalLayerActive) {
      removeLayer(GLOBAL_LAYER_ID);
    } else {
      pickAoiTool(
        {
          type: "tool",
          name: "pick_aoi",
          timestamp: new Date().toISOString(),
          aoi_selection: {
            name: "All countries in the world",
            aois: [],
          },
        },
        () => {}
      );
    }
  };

  const handleMockDataset = (dataset: DatasetInfo) => {
    pickDatasetTool(
      {
        type: "tool",
        name: "pick_dataset",
        timestamp: new Date().toISOString(),
        dataset,
      },
      addMessage
    );
  };

  if (!active || dismissed) return null;

  const pill = (
    <Button
      size="xs"
      variant="secondary"
      className="h-6 px-2 text-xs"
      onClick={() => setCollapsed((v) => !v)}
    >
      <BugIcon size={12} /> Debug{" "}
      {collapsed ? <CaretDownIcon size={10} /> : <CaretUpIcon size={10} />}
    </Button>
  );

  const smallBtn = "h-5 min-h-5 px-1.5 text-[10px]";

  const panel = (
    <div className="rounded-md border border-[#E0E2E5] bg-white p-2 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-600">Debug</span>
        <Button
          size="icon-xs"
          variant="ghost"
          className="h-5 min-h-5 w-5 min-w-5 p-0"
          aria-label="Dismiss debug panel"
          onClick={() => setDismissed(true)}
        >
          <XIcon size={12} />
        </Button>
      </div>

      <div className="flex flex-row items-start gap-3">
        <div>
          <p className="mb-1 text-[10px] font-medium text-gray-400">Layers</p>
          <div className="flex flex-col gap-1">
            <Button
              size="xs"
              variant="secondary"
              className={cn(
                smallBtn,
                globalLayerActive
                  ? "bg-red-100 text-red-700 hover:bg-red-200"
                  : "bg-blue-100 text-blue-700 hover:bg-blue-200"
              )}
              onClick={handleToggleGlobalLayer}
            >
              {globalLayerActive ? "Remove Global" : "Global Layer"}
            </Button>
            <Button
              size="xs"
              variant="secondary"
              className={cn(
                smallBtn,
                "bg-green-100 text-green-700 hover:bg-green-200"
              )}
              onClick={() => handleMockDataset(MOCK_VECTOR_DATASET)}
            >
              MVT context
            </Button>
            <Button
              size="xs"
              variant="secondary"
              className={cn(
                smallBtn,
                "bg-orange-100 text-orange-700 hover:bg-orange-200"
              )}
              onClick={() => handleMockDataset(MOCK_RASTER_IFL_DATASET)}
            >
              IFL raster
            </Button>
            <Button
              size="xs"
              variant="secondary"
              className={cn(
                smallBtn,
                "bg-orange-100 text-orange-700 hover:bg-orange-200"
              )}
              onClick={() =>
                handleMockDataset(MOCK_RASTER_PRIMARY_FOREST_DATASET)
              }
            >
              Primary forest
            </Button>
          </div>
        </div>

        <div>
          <p className="mb-1 text-[10px] font-medium text-gray-400">Toasts</p>
          <div className="flex flex-col gap-1">
            <Button
              size="xs"
              className={smallBtn}
              onClick={() => showServiceUnavailableError("Demo Service")}
            >
              Unavailable
            </Button>
            <Button
              size="xs"
              className={smallBtn}
              onClick={() =>
                showApiError("Example API error message", {
                  title: "API Error",
                })
              }
            >
              API Error
            </Button>
            <Button
              size="xs"
              className={smallBtn}
              onClick={() => showError("Generic error message")}
            >
              Error
            </Button>
            {TOAST_TRIGGERS.map(({ label, type }) => (
              <Button
                key={type}
                size="xs"
                className={smallBtn}
                onClick={() =>
                  toaster.create({
                    title: label,
                    description: `This is a ${type} toast`,
                    type,
                    closable: true,
                    duration: 3000,
                  })
                }
              >
                {label}
              </Button>
            ))}
            <Button size="xs" className={smallBtn} onClick={showLoadingToast}>
              Loading
            </Button>
          </div>
        </div>

        <div>
          <p className="mb-1 text-[10px] font-medium text-gray-400">
            Tool errors
          </p>
          <div className="flex flex-col gap-1">
            {TOOL_ERROR_OPTIONS.map(({ name, label }) => (
              <Button
                key={name}
                size="xs"
                variant="secondary"
                className={smallBtn}
                onClick={() => triggerToolError(name)}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-2 flex flex-col items-start gap-1 border-t border-[#E0E2E5] pt-2">
        <NextLink
          href="/onboarding-debug"
          className="inline-flex items-center gap-1 text-[10px] text-gray-500 hover:text-gray-800"
        >
          <UserPlusIcon size={10} />
          User onboarding and profile →
        </NextLink>
        <NextLink
          href="/chart-debug"
          className="inline-flex items-center gap-1 text-[10px] text-gray-500 hover:text-gray-800"
        >
          <ChartBarIcon size={10} />
          Go to Chart debugger →
        </NextLink>
      </div>
    </div>
  );

  return (
    <div className="relative">
      {pill}
      {!collapsed && (
        <div className="absolute right-0 bottom-[calc(100%+4px)] z-[9999]">
          {panel}
        </div>
      )}
    </div>
  );
}

export default DebugToastsPanel;
