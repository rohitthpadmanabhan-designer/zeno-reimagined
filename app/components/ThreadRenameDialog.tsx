import { useRef, useCallback, useState, useEffect } from "react";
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

interface ThreadRenameDialogProps {
  name: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onRename: (newName: string) => void;
}

function ThreadRenameDialog(props: ThreadRenameDialogProps) {
  const { name, isOpen, onOpenChange, onRename } = props;
  const ref = useRef<HTMLInputElement>(null);
  const [threadName, setThreadName] = useState("");

  useEffect(() => {
    setThreadName(name);
  }, [name, isOpen]);

  const rename = useCallback(() => {
    onRename(threadName);
    onOpenChange(false);
  }, [threadName, onRename, onOpenChange]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogPopup initialFocus={ref}>
        <form
          className="contents"
          onSubmit={(e) => {
            e.preventDefault();
            if (!threadName) return;
            rename();
          }}
        >
          <DialogHeader>
            <DialogTitle>Rename thread</DialogTitle>
          </DialogHeader>
          <DialogPanel className="pb-4">
            <Input
              ref={ref}
              value={threadName}
              onChange={(e) => setThreadName(e.target.value)}
            />
          </DialogPanel>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button variant="default" disabled={!threadName} type="submit">
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}
export default ThreadRenameDialog;
