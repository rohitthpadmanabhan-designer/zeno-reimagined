import { useEffect, useRef, useState, type FormEvent } from "react";
import { useClipboard } from "@chakra-ui/react";
import { Marker } from "react-map-gl/maplibre";
import {
  CheckIcon,
  DotsThreeIcon,
  PaperPlaneTiltIcon,
  XIcon,
} from "@phosphor-icons/react";
import useMapStore from "@/app/store/mapStore";
import useAuthStore from "@/app/store/authStore";
import { Button } from "@/src/shared/ui/astryx/Button";
import { toaster } from "@/src/shared/ui/toaster";
import useFeltStore from "./feltStore";
import useCommentStore, { type MapCommentThread } from "./commentStore";
import { focusedCommentId } from "./comments-share";
import "./felt-comments.css";

function commentAuthor(name: string | null, email: string | null): string {
  if (name?.trim()) return name.trim();
  if (email) return email.split("@")[0] || "You";
  return "You";
}

function initials(name: string): string {
  const part = name.split("@")[0] ?? name;
  return part.slice(0, 1).toUpperCase() || "Y";
}

function relativeTime(ts: number): string {
  const delta = Date.now() - ts;
  const min = Math.round(delta / 60_000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h`;
  const day = Math.round(hr / 24);
  return `${day}d`;
}

function announceResolved() {
  toaster.create({
    type: "success",
    title: "Thread resolved",
    duration: 5000,
    action: {
      label: "Undo",
      onClick: () => useCommentStore.getState().undoResolve(),
    },
  });
}

function ThreadCard({ thread }: { thread: MapCommentThread }) {
  const userEmail = useAuthStore((s) => s.userEmail);
  const userName = useAuthStore((s) => s.userName);
  const author = commentAuthor(userName, userEmail);
  const editingThreadId = useCommentStore((s) => s.editingThreadId);
  const setEditing = useCommentStore((s) => s.setEditing);
  const updateBody = useCommentStore((s) => s.updateBody);
  const replyTo = useCommentStore((s) => s.replyTo);
  const resolveThread = useCommentStore((s) => s.resolveThread);
  const reopenThread = useCommentStore((s) => s.reopenThread);
  const deleteThread = useCommentStore((s) => s.deleteThread);
  const openThread = useCommentStore((s) => s.openThread);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reply, setReply] = useState("");
  const [editBody, setEditBody] = useState(thread.body);
  const editing = editingThreadId === thread.id;
  const clipboard = useClipboard({ value: thread.body });

  const copyThread = () => {
    clipboard.copy();
    setMenuOpen(false);
  };

  return (
    <div className="ax-comment-popover" role="dialog" aria-label="Comment">
      <div className="ax-comment-head">
        <span className="ax-comment-avatar" aria-hidden>
          {initials(thread.author)}
        </span>
        <div className="ax-comment-meta">
          <span className="ax-comment-author">{thread.author}</span>
          <span className="ax-comment-time">
            {relativeTime(thread.createdAt)}
            {thread.resolved ? " · Resolved" : ""}
          </span>
        </div>
        <div className="ax-comment-actions">
          <Button
            variant="ghost"
            size="xs"
            className="ax-btn--icon"
            aria-label={thread.resolved ? "Reopen comment" : "Resolve comment"}
            onClick={() => {
              if (thread.resolved) reopenThread(thread.id);
              else {
                resolveThread(thread.id);
                announceResolved();
              }
            }}
          >
            <CheckIcon size={14} weight={thread.resolved ? "fill" : "bold"} />
          </Button>
          <div className="ax-comment-menu">
            <Button
              variant="ghost"
              size="xs"
              className="ax-btn--icon"
              aria-label="Comment actions"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <DotsThreeIcon size={16} weight="bold" />
            </Button>
            {menuOpen ? (
              <div className="ax-comment-menu-list" role="menu">
                <button
                  type="button"
                  onClick={() => {
                    setEditBody(thread.body);
                    setEditing(thread.id);
                    setMenuOpen(false);
                  }}
                >
                  Edit
                </button>
                <button type="button" onClick={copyThread}>
                  Copy
                </button>
                <button
                  type="button"
                  className="is-danger"
                  onClick={() => {
                    deleteThread(thread.id);
                    setMenuOpen(false);
                  }}
                >
                  Delete thread
                </button>
              </div>
            ) : null}
          </div>
          <Button
            variant="ghost"
            size="xs"
            className="ax-btn--icon"
            aria-label="Close comment"
            onClick={() => openThread(null)}
          >
            <XIcon size={14} weight="bold" />
          </Button>
        </div>
      </div>

      {editing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateBody(thread.id, editBody);
          }}
        >
          <textarea
            className="ax-comment-edit"
            value={editBody}
            onChange={(e) => setEditBody(e.target.value)}
            aria-label="Edit comment"
          />
          <div className="ax-comment-composer-bar">
            <Button variant="ghost" size="xs" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="xs" type="submit">
              Save
            </Button>
          </div>
        </form>
      ) : (
        <p className="ax-comment-body">{thread.body}</p>
      )}

      {thread.replies.length > 0 ? (
        <div className="ax-comment-replies">
          {thread.replies.map((r) => (
            <div key={r.id} className="ax-comment-reply">
              <span className="ax-comment-avatar" aria-hidden>
                {initials(r.author)}
              </span>
              <div>
                <span className="ax-comment-author">{r.author}</span>
                <span className="ax-comment-time">
                  {relativeTime(r.createdAt)}
                </span>
                <p className="ax-comment-body">{r.body}</p>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <form
        className="ax-comment-reply-row"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          replyTo(thread.id, author, reply);
          setReply("");
        }}
      >
        <input
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Reply…"
          aria-label="Reply"
        />
        <Button
          variant="primary"
          size="xs"
          className="ax-btn--icon"
          type="submit"
          aria-label="Send reply"
          disabled={!reply.trim()}
        >
          <PaperPlaneTiltIcon size={14} weight="fill" />
        </Button>
      </form>
    </div>
  );
}

function DraftComposer() {
  const userEmail = useAuthStore((s) => s.userEmail);
  const userName = useAuthStore((s) => s.userName);
  const author = commentAuthor(userName, userEmail);
  const postThread = useCommentStore((s) => s.postThread);
  const cancelDraft = useCommentStore((s) => s.cancelDraft);
  const setPlacing = useCommentStore((s) => s.setPlacing);
  const [body, setBody] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <form
      className="ax-comment-composer"
      onSubmit={(e) => {
        e.preventDefault();
        postThread(author, body);
      }}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <textarea
        ref={inputRef}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Add a comment…"
        aria-label="New comment"
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Escape") {
            e.preventDefault();
            cancelDraft();
            setPlacing(true);
          }
        }}
      />
      <div className="ax-comment-composer-bar">
        <Button
          variant="ghost"
          size="xs"
          onClick={() => {
            cancelDraft();
            setPlacing(true);
          }}
        >
          Cancel
        </Button>
        <Button
          variant="primary"
          size="xs"
          type="submit"
          disabled={!body.trim()}
        >
          Comment
        </Button>
      </div>
    </form>
  );
}

/** Numbered map pins + Felt-style thread popover. Comments stay on this device. */
export function FeltCommentsLayer() {
  const mapRef = useMapStore((s) => s.mapRef);
  const placing = useCommentStore((s) => s.placing);
  const draftLngLat = useCommentStore((s) => s.draftLngLat);
  const threads = useCommentStore((s) => s.threads);
  const listFilter = useCommentStore((s) => s.listFilter);
  const openThreadId = useCommentStore((s) => s.openThreadId);
  const startDraft = useCommentStore((s) => s.startDraft);
  const openThread = useCommentStore((s) => s.openThread);
  const commentsOpen = useFeltStore((s) => s.rightPanel === "comments");
  const mapThreads = threads.filter(
    (thread) => listFilter !== "open" || !thread.resolved
  );

  useEffect(() => {
    const map = mapRef?.getMap();
    if (!map || !placing) return;
    const canvas = map.getCanvas();
    const prev = canvas.style.cursor;
    canvas.style.cursor = "crosshair";
    const onClick = (e: { lngLat: { lng: number; lat: number } }) => {
      startDraft({ lng: e.lngLat.lng, lat: e.lngLat.lat });
    };
    map.on("click", onClick);
    return () => {
      canvas.style.cursor = prev;
      map.off("click", onClick);
    };
  }, [mapRef, placing, startDraft]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const id = focusedCommentId(window.location.search);
    if (!id) return;
    const thread = useCommentStore.getState().threads.find((t) => t.id === id);
    if (!thread) return;
    openThread(id);
    mapRef?.getMap().flyTo({
      center: [thread.lng, thread.lat],
      zoom: Math.max(mapRef.getMap().getZoom(), 5),
    });
  }, [mapRef, openThread]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const state = useCommentStore.getState();
      if (state.draftLngLat) {
        state.cancelDraft();
        if (commentsOpen) state.setPlacing(true);
        return;
      }
      if (state.openThreadId) {
        state.openThread(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [commentsOpen]);

  return (
    <>
      {mapThreads.map((thread) => (
        <Marker
          key={thread.id}
          longitude={thread.lng}
          latitude={thread.lat}
          anchor="bottom"
        >
          <div
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className={[
                "ax-comment-pin",
                openThreadId === thread.id ? "is-open" : "",
                thread.resolved ? "is-resolved" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-label={`Comment ${thread.number}`}
              onClick={() =>
                openThread(openThreadId === thread.id ? null : thread.id)
              }
            >
              <span>{thread.number}</span>
            </button>
            {openThreadId === thread.id ? (
              <div style={{ position: "absolute", left: 18, bottom: 8 }}>
                <ThreadCard thread={thread} />
              </div>
            ) : null}
          </div>
        </Marker>
      ))}
      {draftLngLat ? (
        <Marker
          longitude={draftLngLat.lng}
          latitude={draftLngLat.lat}
          anchor="bottom"
        >
          <div
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="ax-comment-pin is-open" disabled>
              <span>+</span>
            </button>
            <div style={{ position: "absolute", left: 18, bottom: 8 }}>
              <DraftComposer />
            </div>
          </div>
        </Marker>
      ) : null}
    </>
  );
}
