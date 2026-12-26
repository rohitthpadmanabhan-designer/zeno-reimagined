import { useMemo, useState } from "react";
import {
  CheckIcon,
  ChatCircleIcon,
  MagnifyingGlassIcon,
  XIcon,
} from "@phosphor-icons/react";
import useAuthStore from "@/app/store/authStore";
import { Button } from "@/src/shared/ui/astryx/Button";
import { toaster } from "@/src/shared/ui/toaster";
import useMapStore from "@/app/store/mapStore";
import useFeltStore, {
  FELT_COMMENTS_WIDTH_PX,
  FELT_INSET_PX,
  FELT_TOPBAR_HEIGHT_PX,
} from "./feltStore";
import useCommentStore, {
  type CommentListFilter,
  type MapCommentThread,
} from "./commentStore";
import "./felt-comments.css";

const FILTERS: { id: CommentListFilter; label: string }[] = [
  { id: "open", label: "Open" },
  { id: "resolved", label: "Resolved" },
  { id: "all", label: "All" },
];

const LIST_HEADING: Record<CommentListFilter, string> = {
  open: "Open comments",
  resolved: "Resolved comments",
  all: "All comments",
};

function portraitUrl(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const n = (hash % 99) + 1;
  return `https://randomuser.me/api/portraits/men/${n}.jpg`;
}

function initialsFrom(name: string): string {
  const parts = name.trim().split(/[\s@._-]+/).filter(Boolean);
  const letters = parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return letters || "Y";
}

function ThreadAvatar({
  name,
  email,
}: {
  name: string;
  email: string | null;
}) {
  const [failed, setFailed] = useState(false);
  const seed = (email || name || "horizon").trim();
  if (failed) {
    return (
      <span className="ax-comments-avatar-fallback" aria-hidden>
        {initialsFrom(name)}
      </span>
    );
  }
  return (
    <img
      className="ax-comments-avatar"
      src={portraitUrl(seed)}
      alt=""
      onError={() => setFailed(true)}
    />
  );
}

function flyToThread(thread: MapCommentThread) {
  const mapRef = useMapStore.getState().mapRef;
  mapRef?.getMap().flyTo({
    center: [thread.lng, thread.lat],
    zoom: Math.max(mapRef.getMap().getZoom(), 5),
  });
}

export function FeltCommentsPanel() {
  const rightPanel = useFeltStore((s) => s.rightPanel);
  const closeRightPanel = useFeltStore((s) => s.closeRightPanel);
  const threads = useCommentStore((s) => s.threads);
  const openThreadId = useCommentStore((s) => s.openThreadId);
  const placing = useCommentStore((s) => s.placing);
  const listFilter = useCommentStore((s) => s.listFilter);
  const openThread = useCommentStore((s) => s.openThread);
  const setPlacing = useCommentStore((s) => s.setPlacing);
  const setListFilter = useCommentStore((s) => s.setListFilter);
  const resolveThread = useCommentStore((s) => s.resolveThread);
  const reopenThread = useCommentStore((s) => s.reopenThread);
  const userEmail = useAuthStore((s) => s.userEmail);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...threads]
      .filter((thread) => {
        if (listFilter === "open" && thread.resolved) return false;
        if (listFilter === "resolved" && !thread.resolved) return false;
        if (!q) return true;
        return (
          thread.body.toLowerCase().includes(q) ||
          thread.author.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.resolved !== b.resolved) return a.resolved ? 1 : -1;
        return b.createdAt - a.createdAt;
      });
  }, [threads, listFilter, query]);

  const openCount = threads.filter((thread) => !thread.resolved).length;

  if (rightPanel !== "comments") return null;

  return (
    <aside
      className="ax-comments-col"
      style={{
        top: `${FELT_TOPBAR_HEIGHT_PX + FELT_INSET_PX}px`,
        right: `${FELT_INSET_PX}px`,
        bottom: `${FELT_INSET_PX}px`,
        width: `${FELT_COMMENTS_WIDTH_PX}px`,
      }}
      aria-label="Comments"
    >
      <div className="ax-comments">
        <header className="ax-comments-header">
          <span className="ax-comments-title">
            Comments
            {openCount > 0 ? (
              <span className="ax-comments-count">{openCount}</span>
            ) : null}
          </span>
          <Button
            variant="ghost"
            size="xs"
            className="ax-btn--icon"
            aria-label="Close comments"
            onClick={() => {
              setPlacing(false);
              closeRightPanel();
            }}
          >
            <XIcon size={15} weight="bold" />
          </Button>
        </header>

        <div className="ax-comments-search">
          <MagnifyingGlassIcon size={14} aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search comments"
            aria-label="Search comments"
          />
        </div>

        <div
          className="ax-comments-filters"
          role="tablist"
          aria-label="Comment filters"
        >
          {FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={listFilter === filter.id}
              className={
                listFilter === filter.id
                  ? "ax-comments-filter is-active"
                  : "ax-comments-filter"
              }
              onClick={() => setListFilter(filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="ax-comments-empty">
            <span className="ax-comments-empty-icon" aria-hidden>
              <ChatCircleIcon size={22} weight="duotone" />
            </span>
            <p>
              {placing
                ? "Click the map to drop a pin"
                : listFilter === "resolved"
                  ? "No resolved comments"
                  : "No comments yet"}
            </p>
            <span>
              {placing
                ? "The pin stays on this map. Share the link so others can see it."
                : listFilter === "resolved"
                  ? "Resolved threads live here once you close them."
                  : "Drop a pin on the map, then share the link to show it."}
            </span>
            {!placing && listFilter !== "resolved" ? (
              <button
                type="button"
                className="ax-comments-empty-cta"
                onClick={() => setPlacing(true)}
              >
                Comment on map
                <kbd>C</kbd>
              </button>
            ) : null}
          </div>
        ) : (
          <div className="ax-comments-list">
            <div className="ax-comments-list-head">{LIST_HEADING[listFilter]}</div>
            {visible.map((thread) => (
              <div
                key={thread.id}
                className={[
                  "ax-comments-row",
                  openThreadId === thread.id ? "is-open" : "",
                  thread.resolved ? "is-resolved" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <button
                  type="button"
                  className="ax-comments-row-main"
                  onClick={() => {
                    openThread(thread.id);
                    flyToThread(thread);
                  }}
                >
                  <ThreadAvatar name={thread.author} email={userEmail} />
                  <span className="ax-comments-row-copy">
                    <strong>{thread.author}</strong>
                    <span>{thread.body}</span>
                  </span>
                </button>
                <button
                  type="button"
                  className="ax-comments-resolve"
                  aria-label={
                    thread.resolved ? "Reopen comment" : "Resolve comment"
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    if (thread.resolved) {
                      reopenThread(thread.id);
                      return;
                    }
                    resolveThread(thread.id);
                    toaster.create({
                      type: "success",
                      title: "Thread resolved",
                      duration: 5000,
                      action: {
                        label: "Undo",
                        onClick: () => useCommentStore.getState().undoResolve(),
                      },
                    });
                  }}
                >
                  <CheckIcon
                    size={14}
                    weight={thread.resolved ? "fill" : "bold"}
                  />
                </button>
              </div>
            ))}
          </div>
        )}

        {threads.length > 0 ? (
          <div className="ax-comments-hint">
            <kbd>C</kbd>
            <span>Add a comment on the map</span>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
