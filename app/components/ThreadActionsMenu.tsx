import { useState, useCallback } from "react";
import {
  DotsThreeIcon,
  PencilSimpleIcon,
  TrashIcon,
  ShareIcon,
} from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuTrigger,
} from "@/src/shared/ui/coss/menu";
import { useRouter } from "@/src/shared/lib/router";
import useSidebarStore from "../store/sidebarStore";
import useChatStore from "../store/chatStore";
import ThreadDeleteDialog from "./ThreadDeleteDialog";
import ThreadRenameDialog from "./ThreadRenameDialog";
import ThreadShareDialog from "./ThreadShareDialog";

function ThreadActionsMenu({
  thread,
  children,
}: {
  thread: { id: string; name: string; is_public?: boolean };
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const { renameThread, shareThread, deleteThread } = useSidebarStore();
  const { currentThreadId } = useChatStore();

  const [renameOpen, setRenameOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const onRename = useCallback(
    async (name: string) => {
      await renameThread(thread.id, name);
      setRenameOpen(false);
    },
    [thread.id, renameThread]
  );

  const onShare = useCallback(
    async (is_public: boolean) => {
      await shareThread(thread.id, is_public);
    },
    [thread.id, shareThread]
  );

  const onDelete = useCallback(async () => {
    try {
      await deleteThread(thread.id);
      if (currentThreadId === thread.id) {
        router.replace("/app");
      }
    } catch (e) {
      console.error("Failed to delete thread", e);
    }
  }, [currentThreadId, thread.id, router, deleteThread]);

  return (
    <>
      <Menu>
        <MenuTrigger
          render={
            children && typeof children === "object" && "type" in children ? (
              (children as React.ReactElement)
            ) : (
              <Button
                aria-label={`Thread actions for ${thread.name}`}
                variant="ghost"
                size="icon-xs"
                className="thread-actions mr-1 opacity-0 transition-opacity duration-150 hover:bg-black/5 focus-visible:opacity-100 active:bg-black/5"
              >
                <DotsThreeIcon size={20} weight="bold" />
              </Button>
            )
          }
        />
        <MenuPopup side="bottom" align="end">
          <MenuItem
            className="text-muted-foreground"
            onClick={() => setRenameOpen(true)}
          >
            <PencilSimpleIcon />
            Rename
          </MenuItem>
          <MenuItem
            className="text-muted-foreground"
            onClick={() => setShareOpen(true)}
          >
            <ShareIcon />
            Share
          </MenuItem>
          <MenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
            <TrashIcon />
            Delete
          </MenuItem>
        </MenuPopup>
      </Menu>
      <ThreadRenameDialog
        name={thread.name}
        isOpen={renameOpen}
        onOpenChange={setRenameOpen}
        onRename={onRename}
      />
      <ThreadShareDialog
        isPublic={thread.is_public}
        isOpen={shareOpen}
        onOpenChange={setShareOpen}
        onShare={onShare}
        threadId={thread.id}
      />
      <ThreadDeleteDialog
        threadName={thread.name}
        isOpen={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={onDelete}
      />
    </>
  );
}

export default ThreadActionsMenu;
