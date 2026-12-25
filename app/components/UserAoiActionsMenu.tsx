import { useRef, useState } from "react";
import { PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from "@/src/shared/ui/coss/alert-dialog";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Dialog,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "@/src/shared/ui/coss/dialog";
import { Input } from "@/src/shared/ui/coss/input";
import { MenuItem } from "@/src/shared/ui/coss/menu";

import { toaster } from "@/src/shared/ui/toaster";
import useMapStore from "@/app/store/mapStore";
import { findUserAoiLayer, removeUserAoiFromMap } from "@/app/utils/userAoiMap";
import { renameCustomArea } from "@/app/utils/renameCustomArea";
import {
  useDeleteUserAoi,
  useRenameUserAoi,
  type UserAoi,
} from "@/src/entities/user-aoi";

import { AreaCardMenu } from "@/src/shared/ui/AreaCardMenu";

/**
 * Kebab (⋮) menu for a "My areas" card: rename and remove, with toast
 * feedback and map synchronisation.
 */
export default function UserAoiActionsMenu({ userAoi }: { userAoi: UserAoi }) {
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { renameUserAoiAsync, isRenaming } = useRenameUserAoi();
  const { deleteUserAoiAsync, isDeleting } = useDeleteUserAoi();
  const isOwned = userAoi.relationship === "owner";

  // Dialogs stay open on failure so the user can retry; success closes them.
  const handleRename = async (newName: string) => {
    if (newName === userAoi.name) {
      setRenameOpen(false);
      return;
    }
    try {
      await renameUserAoiAsync({ userAoiId: userAoi.id, name: newName });
      if (isOwned) renameCustomArea({ id: userAoi.src_id, name: newName });
      setRenameOpen(false);
      toaster.create({
        title: "Area renamed",
        description: `Renamed to “${newName}”.`,
        type: "success",
        duration: 4000,
      });
    } catch {
      toaster.create({
        title: "Rename failed",
        description: "The area name couldn't be saved. Please try again.",
        type: "error",
        duration: 4000,
      });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteUserAoiAsync(userAoi.id);
      setDeleteOpen(false);
      if (isOwned) {
        // The area no longer exists, so it can't stay on the map.
        const layer = findUserAoiLayer(useMapStore.getState().layers, userAoi);
        if (layer) removeUserAoiFromMap(layer, userAoi);
      }
      toaster.create({
        title: isOwned ? "Area deleted" : "Area removed",
        description: `“${userAoi.name}” was removed from your areas.`,
        type: "success",
        duration: 4000,
      });
    } catch {
      toaster.create({
        title: isOwned ? "Delete failed" : "Remove failed",
        description: "The area couldn't be removed. Please try again.",
        type: "error",
        duration: 4000,
      });
    }
  };

  return (
    <>
      <AreaCardMenu label={`Actions for ${userAoi.name}`}>
        <MenuItem
          className="text-muted-foreground"
          onClick={() => setRenameOpen(true)}
        >
          <PencilSimpleIcon />
          Rename
        </MenuItem>
        <MenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
          <TrashIcon />
          {isOwned ? "Delete" : "Remove from my areas"}
        </MenuItem>
      </AreaCardMenu>
      {renameOpen && (
        <UserAoiRenameDialog
          name={userAoi.name}
          onClose={() => setRenameOpen(false)}
          onRename={handleRename}
          isPending={isRenaming}
        />
      )}
      {deleteOpen && (
        <UserAoiDeleteDialog
          areaName={userAoi.name}
          isOwned={isOwned}
          onClose={() => setDeleteOpen(false)}
          onConfirm={handleDelete}
          isPending={isDeleting}
        />
      )}
    </>
  );
}

function UserAoiRenameDialog({
  name,
  onClose,
  onRename,
  isPending,
}: {
  name: string;
  onClose: () => void;
  onRename: (newName: string) => Promise<void>;
  isPending: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  // Mounted fresh on each open, so this seeds from the current name.
  const [draft, setDraft] = useState(name);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogPopup initialFocus={ref}>
        <form
          className="contents"
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = draft.trim();
            if (!trimmed || isPending) return;
            void onRename(trimmed);
          }}
        >
          <DialogHeader>
            <DialogTitle>Rename area</DialogTitle>
          </DialogHeader>
          <DialogPanel className="pb-4">
            <Input
              ref={ref}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          </DialogPanel>
          <DialogFooter>
            <DialogClose
              render={<Button variant="outline" disabled={isPending} />}
            >
              Cancel
            </DialogClose>
            <Button
              variant="default"
              type="submit"
              loading={isPending}
              disabled={!draft.trim()}
            >
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}

function UserAoiDeleteDialog({
  areaName,
  isOwned,
  onClose,
  onConfirm,
  isPending,
}: {
  areaName: string;
  /** A saved area is only unlisted; an owned area is deleted for good. */
  isOwned: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isPending: boolean;
}) {
  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <AlertDialogPopup>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
        </AlertDialogHeader>
        <div className="px-6 pb-4 text-sm text-muted-foreground">
          {isOwned ? (
            <p>
              This action cannot be undone. This will permanently delete the
              area <strong className="text-foreground">{areaName}</strong>.
            </p>
          ) : (
            <p>
              <strong className="text-foreground">{areaName}</strong> will be
              removed from your areas. Dashboards built on it are not affected.
            </p>
          )}
        </div>
        <AlertDialogFooter>
          <AlertDialogClose
            render={<Button variant="outline" disabled={isPending} />}
          >
            Cancel
          </AlertDialogClose>
          <Button
            variant="destructive"
            loading={isPending}
            onClick={() => void onConfirm()}
          >
            {isOwned ? "Delete" : "Remove"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  );
}
