import type { ReactNode } from "react";
import {
  Dialog,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from "@/src/shared/ui/coss/dialog";

/**
 * The dialog around a form. The form mounts on each open and unmounts on
 * close, so it starts fresh every time.
 */
export function FormDialog({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogPopup showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {open ? children : null}
      </DialogPopup>
    </Dialog>
  );
}
