import { useRef, useCallback, useState, useEffect } from "react";
import {
  GlobeIcon,
  LinkIcon,
  LockIcon,
  CopyIcon,
  CheckIcon,
} from "@phosphor-icons/react";
import { toaster } from "@/src/shared/ui/toaster";
import ChatDisclaimer from "@/src/shared/ui/ChatDisclaimer";
import { useCopyToClipboard } from "@/src/shared/lib/hooks/use-copy-to-clipboard";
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
import { Field, FieldLabel } from "@/src/shared/ui/coss/field";
import { Input } from "@/src/shared/ui/coss/input";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/ui/coss/select";

interface ThreadShareDialogProps {
  threadId: string;
  isPublic?: boolean;
  onShare: (isPublic: boolean) => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const SHARE_OPTIONS = [
  {
    label: "Private (only you can access)",
    value: "false",
  },
  {
    label: "Public (anyone can access)",
    value: "true",
  },
] as const;

function ThreadShareDialog(props: ThreadShareDialogProps) {
  const { threadId, isPublic, onShare, isOpen, onOpenChange } = props;
  const baseUrl =
    import.meta.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
  const shareUrl = `${baseUrl}/app/threads/${threadId}`;
  const { isCopied, copyToClipboard } = useCopyToClipboard();
  const ref = useRef<HTMLButtonElement>(null);
  const [threadIsPublic, setThreadIsPublic] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen && isPublic !== undefined) {
      setThreadIsPublic(isPublic);
    }
  }, [isPublic, isOpen]);

  const updateVisibility = useCallback(
    async (newIsPublic: boolean) => {
      try {
        setThreadIsPublic(newIsPublic);
        await onShare(newIsPublic);
        toaster.create({
          title: "Visibility updated",
          description: `Thread ${threadId} is now ${
            newIsPublic ? "public" : "private"
          }`,
          type: "success",
          duration: 3000,
        });
      } catch (error) {
        // Revert the local state on error
        setThreadIsPublic(!newIsPublic);
        toaster.create({
          title: "Visibility update failed",
          description: `Failed to make thread ${threadId} ${
            newIsPublic ? "public" : "private"
          }. Please try again.`,
          type: "error",
          duration: 4000,
        });
        console.error("Failed to update thread visibility:", error);
      }
    },
    [onShare, threadId]
  );

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogPopup initialFocus={ref}>
        <DialogHeader>
          <DialogTitle>Share Conversation</DialogTitle>
        </DialogHeader>
        <DialogPanel className="flex flex-col gap-4 pb-4">
          <ChatDisclaimer className="my-0">
            Sharing creates a public, view-only link to this conversation. Make
            sure it contains no personal or sensitive information. You can
            switch Visibility back to private later. For more information, read
            our{" "}
            <a
              className="text-primary underline decoration-dotted"
              rel="noreferrer"
              target="_blank"
              href="https://www.wri.org/about/legal/general-terms-use"
            >
              Terms of use
            </a>
            .
          </ChatDisclaimer>
          <Field className="w-full">
            <FieldLabel>Visibility</FieldLabel>
            <Select
              value={threadIsPublic.toString()}
              onValueChange={(value) => {
                if (value === "true" || value === "false") {
                  updateVisibility(value === "true");
                }
              }}
            >
              <SelectTrigger ref={ref} size="sm" className="w-full">
                <SelectValue>
                  <span className="flex items-center gap-2">
                    {threadIsPublic ? <GlobeIcon /> : <LockIcon />}
                    {threadIsPublic
                      ? "Public (anyone can access)"
                      : "Private (only you can access)"}
                  </span>
                </SelectValue>
              </SelectTrigger>
              <SelectPopup>
                {SHARE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <span className="flex items-center gap-2">
                      {option.value === "true" ? <GlobeIcon /> : <LockIcon />}
                      {option.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </Field>
          {threadIsPublic && (
            <Input value={shareUrl} className="w-full" readOnly />
          )}
        </DialogPanel>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancel
          </DialogClose>
          {threadIsPublic ? (
            <Button onClick={() => copyToClipboard(shareUrl)}>
              {isCopied ? <CheckIcon /> : <CopyIcon />}
              {isCopied ? "Link Copied" : "Copy share link"}
            </Button>
          ) : (
            <Button onClick={() => updateVisibility(true)}>
              <LinkIcon />
              Create share link
            </Button>
          )}
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}

export default ThreadShareDialog;
