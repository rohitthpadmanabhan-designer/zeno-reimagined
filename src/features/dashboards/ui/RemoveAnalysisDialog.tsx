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
 * Confirmation for removing a whole analysis from a dashboard — the widget
 * DELETE, not a per-chart hide.
 *
 * Shared by every surface that can trigger that delete: the grid module's
 * header X, the Analyses pane card toggle, and the chat-side "On dashboard"
 * button. They used to disagree (the grid confirmed, the toggles removed
 * silently) even though all three discard the same thing.
 */
export default function RemoveAnalysisDialog({
  open,
  onOpenChange,
  customized,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /**
   * Whether the widget carries hand-arranged config
   * (`hasWidgetCustomization`) — the copy names what the delete throws away,
   * since none of it is recoverable by re-adding the analysis.
   */
  customized: boolean;
  onConfirm: () => void;
}) {
  const { t } = useTranslation();
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogPopup className="max-w-sm">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t("dashboards.removeAnalysis.title")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t(
              customized
                ? "dashboards.removeAnalysis.body.customized"
                : "dashboards.removeAnalysis.body"
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogClose render={<Button variant="outline" size="sm" />}>
            {t("dashboards.action.cancel")}
          </AlertDialogClose>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => {
              onOpenChange(false);
              onConfirm();
            }}
          >
            {t("dashboards.action.remove")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  );
}
