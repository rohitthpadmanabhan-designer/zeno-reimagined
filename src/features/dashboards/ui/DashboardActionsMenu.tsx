import { useState } from "react";
import {
  DotsThreeVerticalIcon,
  PencilSimpleIcon,
  TrashIcon,
} from "@phosphor-icons/react";

import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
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
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuTrigger,
} from "@/src/shared/ui/coss/menu";
import { toaster } from "@/src/shared/ui/toaster";
import { Trans, useTranslation } from "@/src/shared/lib/i18n";
import type { Dashboard } from "../api/schemas";
import { useDeleteDashboard, useRenameDashboard } from "./dashboardQueries";

export default function DashboardActionsMenu({
  dashboard,
}: {
  dashboard: Dashboard;
}) {
  const { t } = useTranslation();
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const renameDashboard = useRenameDashboard(dashboard.id);
  const deleteDashboard = useDeleteDashboard();

  const onRename = (name: string) => {
    if (!name || name === dashboard.name) return;
    renameDashboard.mutate(name, {
      onError: () =>
        toaster.create({
          title: t("dashboards.rename.failed.title"),
          description: t("dashboards.rename.failed.description"),
          type: "error",
          duration: 4000,
        }),
    });
  };

  const onDelete = () => {
    deleteDashboard.mutate(dashboard.id, {
      onError: () =>
        toaster.create({
          title: t("dashboards.delete.failed.title"),
          description: t("dashboards.delete.failed.description"),
          type: "error",
          duration: 4000,
        }),
    });
  };

  return (
    <>
      <Menu>
        <MenuTrigger
          render={
            <Button
              aria-label={t("dashboards.card.actions", {
                name: dashboard.name,
              })}
              variant="ghost"
              size="icon-xs"
              className="rounded-sm text-muted-foreground bg-white/50 hover:bg-black/5"
            />
          }
        >
          <DotsThreeVerticalIcon size={16} weight="bold" />
        </MenuTrigger>
        <MenuPopup>
          <MenuItem
            className="text-muted-foreground"
            onClick={() => setRenameOpen(true)}
          >
            <PencilSimpleIcon />
            {t("dashboards.action.rename")}
          </MenuItem>
          <MenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
            <TrashIcon />
            {t("dashboards.action.delete")}
          </MenuItem>
        </MenuPopup>
      </Menu>
      {renameOpen && (
        <DashboardRenameDialog
          name={dashboard.name}
          isOpen={renameOpen}
          onOpenChange={setRenameOpen}
          onRename={onRename}
        />
      )}
      {deleteOpen && (
        <DashboardDeleteDialog
          dashboardName={dashboard.name}
          isOpen={deleteOpen}
          onOpenChange={setDeleteOpen}
          onConfirm={onDelete}
        />
      )}
    </>
  );
}

function DashboardRenameDialog({
  name,
  isOpen,
  onOpenChange,
  onRename,
}: {
  name: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onRename: (newName: string) => void;
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(name);
  // Re-seed the draft from the current name each time the dialog opens
  // (render-time derived state, not an effect, to avoid a cascading render).
  const [prevOpen, setPrevOpen] = useState(isOpen);
  if (prevOpen !== isOpen) {
    setPrevOpen(isOpen);
    if (isOpen) setDraft(name);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogPopup>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            onRename(draft.trim());
            onOpenChange(false);
          }}
        >
          <DialogHeader>
            <DialogTitle>{t("dashboards.rename.title")}</DialogTitle>
          </DialogHeader>
          <DialogPanel className="pb-4">
            <Input
              autoFocus
              aria-label={t("dashboards.header.name")}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          </DialogPanel>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              {t("dashboards.action.cancel")}
            </DialogClose>
            <Button disabled={!draft.trim()} type="submit">
              {t("dashboards.action.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}

function DashboardDeleteDialog({
  dashboardName,
  isOpen,
  onOpenChange,
  onConfirm,
}: {
  dashboardName: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  const { t } = useTranslation();
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogPopup>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("dashboards.delete.title")}</AlertDialogTitle>
          <AlertDialogDescription>
            <Trans
              i18nKey="dashboards.delete.body"
              values={{ name: dashboardName }}
              components={{ strong: <strong /> }}
            />
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogClose render={<Button variant="outline" />}>
            {t("dashboards.action.cancel")}
          </AlertDialogClose>
          <Button
            variant="destructive"
            onClick={() => {
              onOpenChange(false);
              onConfirm();
            }}
          >
            {t("dashboards.action.delete")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  );
}
