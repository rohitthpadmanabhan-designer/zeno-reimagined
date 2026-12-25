import { useCallback, useRef, useState, type ReactNode } from "react";

import { cn } from "@/src/shared/lib/cn";
import { Link, usePathname } from "@/src/shared/lib/router";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/src/shared/ui/coss/accordion";
import { Spinner } from "@/src/shared/ui/coss/spinner";
import useChatStore from "@/app/store/chatStore";
import useMapStore from "@/app/store/mapStore";
import ThreadActionsMenu from "./ThreadActionsMenu";
import { useThreadsInfinite } from "@/app/hooks/useThreadsInfinite";
import { useIntersectionObserver } from "@/src/shared/lib/hooks/use-intersection-observer";
import { threadClickTarget } from "@/app/utils/threadNavigation";

/**
 * The current `location.search`, captured once on mount.
 */
function useMountSearch(): string {
  const [search] = useState(() => window.location.search);
  return search;
}

function ThreadLink({
  href,
  children,
  isActive,
  onClick,
}: {
  href?: string;
  children: ReactNode;
  isActive?: boolean;
  onClick?: () => void;
}) {
  const className = cn(
    "block w-full flex-1 cursor-pointer truncate text-sm no-underline outline-none hover:no-underline",
    isActive && "text-primary"
  );
  if (href) {
    return (
      <Link href={href} className={className} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={cn(className, "text-left")}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function ThreadSection({
  threads,
  label,
  value,
  currentThreadId,
  onThreadOpen,
  footer,
}: {
  threads: {
    id: string;
    name: string;
    updated_at: string;
    is_public: boolean;
  }[];
  label: string;
  value: string;
  currentThreadId: string | null;
  onThreadOpen?: () => void;
  footer?: React.ReactNode;
}) {
  const pathname = usePathname();
  const search = useMountSearch();

  const openThreadInPlace = (threadId: string) => {
    const chat = useChatStore.getState();
    if (chat.currentThreadId !== threadId) {
      chat.reset();
      useMapStore.getState().reset();
      chat.fetchThread(threadId);
    }
    onThreadOpen?.();
  };

  if (!threads.length && !footer) return null;
  return (
    <AccordionItem value={value} className="border-none">
      <AccordionTrigger className="cursor-pointer px-3 py-1">
        <span className="mr-auto ml-2 text-xs font-normal text-muted-foreground">
          {label}
        </span>
      </AccordionTrigger>
      <AccordionPanel className="px-0 pt-0">
        <div className="mt-1 flex flex-col gap-1">
          {threads.map((thread) => {
            const isActive = currentThreadId === thread.id;
            const target = threadClickTarget(pathname, thread.id, search);
            return (
              <div
                key={thread.id}
                role="group"
                className={cn(
                  "mx-4 flex items-center justify-between rounded-sm pr-0 pl-2 hover:bg-muted focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-neutral-400 [&:focus-within_.thread-actions]:opacity-100 [&:hover_.thread-actions]:opacity-100",
                  isActive && "bg-background text-primary"
                )}
              >
                {target.kind === "navigate" ? (
                  <ThreadLink
                    href={target.href}
                    isActive={isActive}
                    onClick={onThreadOpen}
                  >
                    {thread.name}
                  </ThreadLink>
                ) : (
                  <ThreadLink
                    isActive={isActive}
                    onClick={() => openThreadInPlace(thread.id)}
                  >
                    {thread.name}
                  </ThreadLink>
                )}
                <div onClick={(e) => e.stopPropagation()}>
                  <ThreadActionsMenu thread={thread} />
                </div>
              </div>
            );
          })}
        </div>
        {footer}
      </AccordionPanel>
    </AccordionItem>
  );
}

/**
 * The user's past conversations grouped into Today, Previous 7 days and
 * Older.
 */
export default function ConversationHistoryList({
  onThreadOpen,
}: {
  onThreadOpen?: () => void;
}) {
  const { currentThreadId } = useChatStore();
  const { threadGroups, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useThreadsInfinite();

  const sentinelRef = useRef<HTMLDivElement>(null);

  const handleLoadMore = useCallback(() => {
    fetchNextPage();
  }, [fetchNextPage]);

  useIntersectionObserver(sentinelRef, handleLoadMore, {
    enabled: hasNextPage && !isFetchingNextPage,
    rootMargin: "200px",
  });

  const hasTodayThreads = threadGroups.today.length > 0;
  const hasPreviousWeekThreads = threadGroups.previousWeek.length > 0;
  const hasOlderThreads = threadGroups.older.length > 0;

  return (
    <Accordion multiple defaultValue={["today", "previousWeek"]}>
      {hasTodayThreads && (
        <ThreadSection
          threads={threadGroups.today}
          label="Today"
          value="today"
          currentThreadId={currentThreadId}
          onThreadOpen={onThreadOpen}
        />
      )}
      {hasPreviousWeekThreads && (
        <ThreadSection
          threads={threadGroups.previousWeek}
          label="Previous 7 days"
          value="previousWeek"
          currentThreadId={currentThreadId}
          onThreadOpen={onThreadOpen}
        />
      )}
      {(hasOlderThreads || hasNextPage) && (
        <ThreadSection
          threads={threadGroups.older}
          label="Older Conversations"
          value="older"
          currentThreadId={currentThreadId}
          onThreadOpen={onThreadOpen}
          footer={
            <>
              <div ref={sentinelRef} />
              {isFetchingNextPage && (
                <div className="flex justify-center py-2">
                  <Spinner className="size-4 text-muted-foreground" />
                </div>
              )}
            </>
          }
        />
      )}
    </Accordion>
  );
}
