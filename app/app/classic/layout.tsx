import { StackPlusIcon } from "@phosphor-icons/react";
import { Link } from "@/src/shared/lib/router";

import PageHeader from "@/app/components/PageHeader";
import { useAuthGuard } from "@/app/hooks/useAuthGuard";
import Map from "@/app/components/Map";
import ChatStatusInfo from "@/src/shared/ui/ChatStatusInfo";
import { LayerMenu } from "@/app/components/ContextMenu";

import { Legend } from "@/app/components/legend/Legend";
import { useLegendHook } from "@/app/components/legend/useLegendHook";
import useMapStore from "@/app/store/mapStore";
import { Badge } from "@/src/shared/ui/coss/badge";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Dialog,
  DialogFooter,
  DialogPanel,
  DialogPopup,
  DialogTrigger,
} from "@/src/shared/ui/coss/dialog";

export default function ClassicLayout() {
  const isReady = useAuthGuard();
  const { layers, handleLayerAction } = useLegendHook();

  if (!isReady) return null;

  return (
    <div className="grid h-screen max-h-screen grid-rows-[min-content_minmax(0px,1fr)] bg-background">
      <PageHeader />
      <div className="relative h-[calc(100vh-3rem)] overflow-hidden">
        <div className="absolute top-16 left-4 z-[100] flex w-full justify-start lg:top-4 lg:left-0 lg:justify-center">
          <LayerDialog />
        </div>
        <ChatStatusInfo className="absolute top-4 left-4 z-100 m-0 rounded-md p-2">
          <p>
            AI features are unavailable.{" "}
            <Link href="/app" className="text-primary underline">
              Go back to AI conversations
            </Link>
            .
          </p>
        </ChatStatusInfo>
        <Legend layers={layers} onLayerAction={handleLayerAction} />
        <Map disableMapAreaControls />
      </div>
    </div>
  );
}

function LayerDialog() {
  const { layers, removeLayer } = useMapStore();
  // Count datasets, not their context sub-layers (parentLayerId set).
  const datasetLayers = layers.filter(
    (l) => typeof l.datasetId === "number" && !l.parentLayerId
  );
  const selectedItems = datasetLayers.length;

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            size="sm"
            variant="secondary"
            aria-label="Open data layer dialog"
            className="bg-background hover:bg-muted"
          />
        }
      >
        <StackPlusIcon /> Add data layer
      </DialogTrigger>
      <DialogPopup className="max-h-[75vh] min-h-[30rem] max-w-2xl">
        <DialogPanel className="flex min-h-0 flex-1 overflow-visible p-0">
          <LayerMenu />
        </DialogPanel>
        <DialogFooter className="flex items-center justify-between border-t border-border px-3 py-2">
          <Badge className="rounded-full">
            {selectedItems ? selectedItems : "No items"} selected{" "}
          </Badge>
          <Button
            size="xs"
            variant="ghost"
            className="ml-auto rounded-full text-primary"
            disabled={!selectedItems}
            onClick={() => {
              // Remove every dataset layer, including context sub-layers.
              layers
                .filter((l) => typeof l.datasetId === "number")
                .forEach((l) => removeLayer(l.id));
            }}
          >
            Clear all
          </Button>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}
