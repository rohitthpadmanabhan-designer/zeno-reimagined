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
  const parts = name.trim().split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return (parts[0] ?? "Y").slice(0, 2).toUpperCase() || "Y";
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  return target.isContentEditable;
}

function beginCommentMode() {
  const felt = useFeltStore.getState();
  if (felt.rightPanel !== "comments") {
    felt.toggleComments();
    return;
  }
  const comments = useCommentStore.getState();
  comments.cancelDraft();
  comments.setPlacing(true);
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
          <button
            type="button"
            className="ax-comment-icon"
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
          </button>
          <div className="ax-comment-menu">
            <button
              type="button"
              className="ax-comment-icon"
              aria-label="Comment actions"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <DotsThreeIcon size={16} weight="bold" />
            </button>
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
          <button
            type="button"
            className="ax-comment-icon"
            aria-label="Close comment"
            onClick={() => openThread(null)}
          >
            <XIcon size={14} weight="bold" />
          </button>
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
        <button
          type="submit"
          className="ax-comment-send"
          aria-label="Send reply"
          disabled={!reply.trim()}
        >
          <PaperPlaneTiltIcon size={14} weight="fill" />
        </button>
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
  const body = useCommentStore((s) => s.draftBody);
  const setDraftBody = useCommentStore((s) => s.setDraftBody);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const el = formRef.current;
    if (!el) return;
    const stop = (e: Event) => {
      e.stopPropagation();
    };
    el.addEventListener("pointerdown", stop, true);
    el.addEventListener("mousedown", stop, true);
    el.addEventListener("click", stop, true);
    el.addEventListener("keydown", stop, true);
    return () => {
      el.removeEventListener("pointerdown", stop, true);
      el.removeEventListener("mousedown", stop, true);
      el.removeEventListener("click", stop, true);
      el.removeEventListener("keydown", stop, true);
    };
  }, []);

  const submit = () => {
    postThread(author, body);
  };

  return (
    <form
      ref={formRef}
      className="ax-comment-composer"
      onSubmit={(e) => {
        e.preventDefault();
        e.nativeEvent.stopImmediatePropagation();
        submit();
      }}
    >
      <div className="ax-comment-composer-head">
        <span className="ax-comment-avatar" aria-hidden>
          {initials(author)}
        </span>
        <span className="ax-comment-author">{author}</span>
      </div>
      <textarea
        ref={inputRef}
        value={body}
        onChange={(e) => setDraftBody(e.target.value)}
        placeholder="Add a comment…"
        aria-label="New comment"
        rows={3}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            cancelDraft();
            setPlacing(true);
          }
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
      />
      <div className="ax-comment-composer-bar">
        <button
          type="button"
          className="ax-comment-ghost"
          onClick={() => {
            cancelDraft();
            setPlacing(true);
          }}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="ax-comment-post"
          disabled={!body.trim()}
        >
          Comment
        </button>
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
    if (!map || !placing || draftLngLat) return;
    const canvas = map.getCanvas();
    const prev = canvas.style.cursor;
    canvas.style.cursor = "crosshair";
    const onMapClick = (e: { lngLat: { lng: number; lat: number }; originalEvent: MouseEvent }) => {
      const target = e.originalEvent.target;
      if (
        target instanceof Element &&
        target.closest(
          ".ax-comment-marker, .ax-comment-pin, .ax-comment-composer, .ax-comment-popover, .ax-comment-anchor, .ax-aoi-place, .ax-composer, .ax-topbar, .ax-comments-col, .ax-canvas-tools"
        )
      ) {
        return;
      }
      startDraft({ lng: e.lngLat.lng, lat: e.lngLat.lat });
    };
    map.on("click", onMapClick);
    return () => {
      canvas.style.cursor = prev;
      map.off("click", onMapClick);
    };
  }, [mapRef, placing, draftLngLat, startDraft]);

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
      if (e.key === "c" || e.key === "C") {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (isTypingTarget(e.target)) return;
        e.preventDefault();
        beginCommentMode();
        return;
      }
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
          style={{ pointerEvents: "auto", zIndex: 2 }}
        >
          <div
            className="ax-comment-marker"
            onPointerDown={(e) => e.stopPropagation()}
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
              <span>{initials(thread.author)}</span>
            </button>
            {openThreadId === thread.id ? (
              <div className="ax-comment-anchor">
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
          style={{ pointerEvents: "auto", zIndex: 3 }}
        >
          <div
            className="ax-comment-marker"
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="ax-comment-pin is-open" disabled>
              <span>+</span>
            </button>
            <div className="ax-comment-anchor">
              <DraftComposer />
            </div>
          </div>
        </Marker>
      ) : null}
    </>
  );
}
