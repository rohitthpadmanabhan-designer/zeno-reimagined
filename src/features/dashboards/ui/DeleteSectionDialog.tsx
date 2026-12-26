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
import { useTranslation } from "@/src/shared/lib/i18n";

/**
 * Confirmation for deleting a section that holds modules. The backend can
 * delete the section alone, dropping its modules to the top of the dashboard,
 * or delete them with it; the owner picks. An empty section has nothing to
 * lose, so its X deletes without asking.
 */
export default function DeleteSectionDialog({
  open,
  onOpenChange,
  title,
  moduleCount,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  moduleCount: number;
  onConfirm: (deleteWidgets: boolean) => void;
}) {
  const { t } = useTranslation();
  const confirm = (deleteWidgets: boolean) => {
    onOpenChange(false);
    onConfirm(deleteWidgets);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogPopup className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t("dashboards.section.deleteDialog.title")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t("dashboards.section.deleteDialog.body", {
              title,
              count: moduleCount,
            })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogClose render={<Button variant="outline" size="sm" />}>
            {t("dashboards.action.cancel")}
          </AlertDialogClose>
          <Button variant="outline" size="sm" onClick={() => confirm(false)}>
            {t("dashboards.section.deleteDialog.keep")}
          </Button>
          <Button variant="destructive" size="sm" onClick={() => confirm(true)}>
            {t("dashboards.section.deleteDialog.deleteAll")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  );
}
