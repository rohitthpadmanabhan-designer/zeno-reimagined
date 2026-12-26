import { ChatCircleIcon, XIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/astryx/Button";
import useMapStore from "@/app/store/mapStore";
import useFeltStore, {
  FELT_COMMENTS_WIDTH_PX,
  FELT_INSET_PX,
  FELT_TOPBAR_HEIGHT_PX,
} from "./feltStore";
import useCommentStore from "./commentStore";
import "./felt-comments.css";

export function FeltCommentsPanel() {
  const rightPanel = useFeltStore((s) => s.rightPanel);
  const closeRightPanel = useFeltStore((s) => s.closeRightPanel);
  const threads = useCommentStore((s) => s.threads);
  const openThreadId = useCommentStore((s) => s.openThreadId);
  const placing = useCommentStore((s) => s.placing);
  const openThread = useCommentStore((s) => s.openThread);
  const setPlacing = useCommentStore((s) => s.setPlacing);
  const mapRef = useMapStore((s) => s.mapRef);

  if (rightPanel !== "comments") return null;

  const sorted = [...threads].sort((a, b) => {
    if (a.resolved !== b.resolved) return a.resolved ? 1 : -1;
    return b.createdAt - a.createdAt;
  });

  return (
    <aside
      className="ax-comments"
      style={{
        top: FELT_TOPBAR_HEIGHT_PX + FELT_INSET_PX,
        right: FELT_INSET_PX,
        bottom: FELT_INSET_PX,
        width: FELT_COMMENTS_WIDTH_PX,
      }}
      aria-label="Comments"
    >
      <header className="ax-comments-header">
        <span className="ax-comments-title">Comments</span>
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
      <p className="ax-comments-note">
        Stored on this device. Click the map to drop a pin.
      </p>
      {sorted.length === 0 ? (
        <p className="ax-comments-empty">
          {placing
            ? "Click anywhere on the map to add a comment."
            : "No comments yet."}
        </p>
      ) : (
        <div className="ax-comments-list">
          {sorted.map((thread) => (
            <button
              key={thread.id}
              type="button"
              className={[
                "ax-comments-row",
                openThreadId === thread.id ? "is-open" : "",
                thread.resolved ? "is-resolved" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => {
                openThread(thread.id);
                mapRef?.getMap().flyTo({
                  center: [thread.lng, thread.lat],
                  zoom: Math.max(mapRef.getMap().getZoom(), 5),
                });
              }}
            >
              <span className="ax-comments-num">{thread.number}</span>
              <span>
                <strong style={{ display: "block", fontSize: 13 }}>
                  {thread.author}
                </strong>
                <span
                  style={{
                    display: "block",
                    fontSize: 12,
                    color: "var(--gui-subtle)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    maxWidth: 220,
                  }}
                >
                  {thread.body}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
      <div className="ax-comments-hint">
        <ChatCircleIcon size={14} weight="bold" /> Click map to comment
      </div>
    </aside>
  );
}
