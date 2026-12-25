import { useRef, useState } from "react";
import { toSentenceCase } from "@/src/shared/lib/format-text/format-text";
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
import type { TypeChange } from "../lib/type-changes";

export function SuperuserConfirmDialog({
  change,
  onConfirm,
  onCancel,
}: {
  change: TypeChange | null;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  // Keep the last change on screen while the dialog animates out.
  const [shown, setShown] = useState(change);
  if (change !== null && change !== shown) setShown(change);
  if (shown === null) return null;

  const { email } = shown.user;
  const promote = shown.to === "superuser";
  const newType = toSentenceCase(shown.to);

  return (
    <AlertDialog
      open={change !== null}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <AlertDialogPopup initialFocus={cancelRef}>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {promote
              ? `Make ${email} a superuser?`
              : `Remove superuser from ${email}?`}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {promote
              ? "Superusers can see every user, change anyone's type and download the full user list."
              : `They lose access to Manage Users, Trace Analytics and Evals and become ${newType}.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogClose
            render={
              <Button ref={cancelRef} variant="outline">
                Cancel
              </Button>
            }
          />
          <Button variant="default" onClick={onConfirm}>
            {promote ? "Make superuser" : `Change to ${newType}`}
          </Button>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  );
}
