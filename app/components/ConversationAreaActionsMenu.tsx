import { FloppyDiskIcon, XIcon } from "@phosphor-icons/react";
import { MenuItem } from "@/src/shared/ui/coss/menu";
import { toaster } from "@/src/shared/ui/toaster";
import type { Layer } from "@/app/store/layerManagerSlice";
import useMapStore from "@/app/store/mapStore";
import { listSavableAreas } from "@/app/utils/savableAreas";
import { useSaveUserAoi, useUserAois } from "@/src/entities/user-aoi";

import { AreaCardMenu } from "@/src/shared/ui/AreaCardMenu";

/**
 * Kebab (⋮) menu for an "in this conversation" area card: save the area to the
 * user's areas, and remove it from the conversation.
 *
 * "Save area" mirrors the on-map AOI menu (`useAoiActions.saveArea`): it saves
 * each source area on the layer to the user's areas by reference, so no
 * geometry is copied. It only appears while the layer has a source area that
 * isn't saved yet; drawn and uploaded areas are already in "My areas".
 */
export default function ConversationAreaActionsMenu({
  layer,
}: {
  layer: Layer;
}) {
  const { saveUserAoiAsync, isSaving } = useSaveUserAoi();
  const { data: userAois = [] } = useUserAois();

  const name = layer.aoiSelection?.name ?? layer.name;
  const savable = listSavableAreas(layer, userAois);

  const handleSave = async () => {
    if (isSaving || savable.length === 0) return;
    const results = await Promise.allSettled(
      savable.map((area) => saveUserAoiAsync(area))
    );
    toaster.create(saveResultToast(results, name));
  };

  const handleRemove = () => {
    useMapStore.getState().removeLayer(layer.id);
  };

  return (
    <AreaCardMenu label={`Actions for ${name}`}>
      {savable.length > 0 && (
        <MenuItem
          className="text-muted-foreground"
          onClick={() => void handleSave()}
        >
          <FloppyDiskIcon />
          Save area
        </MenuItem>
      )}
      <MenuItem className="text-muted-foreground" onClick={handleRemove}>
        <XIcon />
        Remove from conversation
      </MenuItem>
    </AreaCardMenu>
  );
}

/** Choose the toast for saving a layer's source areas. */
function saveResultToast(
  results: PromiseSettledResult<unknown>[],
  name: string
): Parameters<typeof toaster.create>[0] {
  const rejected = results.flatMap((r) =>
    r.status === "rejected" ? [r.reason] : []
  );
  // A 409 means the area was saved elsewhere since the list was loaded.
  const failed = rejected.filter(
    (reason) => (reason as { status?: number }).status !== 409
  );
  if (failed.length > 0) {
    return {
      title: "Couldn't save this area",
      description: "Please try again.",
      type: "error",
      duration: 4000,
    };
  }
  const saved = results.length - rejected.length;
  if (saved === 0) {
    return {
      title: "Already in your areas",
      description: `“${name}” is already in your areas.`,
      type: "info",
      duration: 4000,
    };
  }
  return {
    title: "Area saved",
    description: `“${name}” was added to your areas.`,
    type: "success",
    duration: 4000,
  };
}
