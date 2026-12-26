import { create } from "zustand";

import { commentsFromSearch, mergeCommentThreads } from "./comments-share";

const STORAGE_KEY = "horizon-map-comments-v1";

export type MapCommentReply = {
  id: string;
  author: string;
  body: string;
  createdAt: number;
};

export type MapCommentThread = {
  id: string;
  number: number;
  lng: number;
  lat: number;
  author: string;
  body: string;
  createdAt: number;
  resolved: boolean;
  replies: MapCommentReply[];
};

function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `c-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function loadLocalThreads(): MapCommentThread[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MapCommentThread[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadThreads(): MapCommentThread[] {
  if (typeof window === "undefined") return [];
  const merged = mergeCommentThreads(
    loadLocalThreads(),
    commentsFromSearch(window.location.search)
  );
  if (merged.length > 0) persist(merged);
  return merged;
}

function persist(threads: MapCommentThread[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
  } catch {
    /* quota / private mode */
  }
}

export type CommentListFilter = "open" | "resolved" | "all";

interface CommentState {
  threads: MapCommentThread[];
  placing: boolean;
  draftLngLat: { lng: number; lat: number } | null;
  draftBody: string;
  openThreadId: string | null;
  editingThreadId: string | null;
  listFilter: CommentListFilter;
  lastResolvedId: string | null;
  setPlacing: (placing: boolean) => void;
  setDraftBody: (body: string) => void;
  startDraft: (lngLat: { lng: number; lat: number }) => void;
  cancelDraft: () => void;
  postThread: (author: string, body: string) => MapCommentThread | null;
  openThread: (id: string | null) => void;
  replyTo: (id: string, author: string, body: string) => void;
  updateBody: (id: string, body: string) => void;
  setEditing: (id: string | null) => void;
  setListFilter: (filter: CommentListFilter) => void;
  resolveThread: (id: string) => void;
  reopenThread: (id: string) => void;
  undoResolve: () => void;
  toggleResolved: (id: string) => void;
  deleteThread: (id: string) => void;
}

const useCommentStore = create<CommentState>((set, get) => ({
  threads: loadThreads(),
  placing: false,
  draftLngLat: null,
  draftBody: "",
  openThreadId: null,
  editingThreadId: null,
  listFilter: "open",
  lastResolvedId: null,
  setPlacing: (placing) =>
    set({
      placing,
      draftLngLat: placing ? get().draftLngLat : null,
    }),
  setDraftBody: (draftBody) => set({ draftBody }),
  startDraft: (lngLat) =>
    set({
      draftLngLat: lngLat,
      draftBody: "",
      placing: false,
      openThreadId: null,
    }),
  cancelDraft: () => set({ draftLngLat: null, draftBody: "" }),
  postThread: (author, body) => {
    const draft = get().draftLngLat;
    const trimmed = body.trim();
    if (!draft || !trimmed) return null;
    const existing = get().threads;
    const nextNumber =
      existing.reduce((max, t) => Math.max(max, t.number), 0) + 1;
    const thread: MapCommentThread = {
      id: uid(),
      number: nextNumber,
      lng: draft.lng,
      lat: draft.lat,
      author: author.trim() || "You",
      body: trimmed,
      createdAt: Date.now(),
      resolved: false,
      replies: [],
    };
    const threads = [...existing, thread];
    persist(threads);
    set({
      threads,
      draftLngLat: null,
      draftBody: "",
      openThreadId: thread.id,
      placing: false,
    });
    return thread;
  },
  openThread: (id) =>
    set({ openThreadId: id, draftLngLat: id ? null : get().draftLngLat }),
  replyTo: (id, author, body) => {
    const trimmed = body.trim();
    if (!trimmed) return;
    const threads = get().threads.map((t) =>
      t.id === id
        ? {
            ...t,
            replies: [
              ...t.replies,
              {
                id: uid(),
                author: author.trim() || "You",
                body: trimmed,
                createdAt: Date.now(),
              },
            ],
          }
        : t
    );
    persist(threads);
    set({ threads });
  },
  updateBody: (id, body) => {
    const trimmed = body.trim();
    if (!trimmed) return;
    const threads = get().threads.map((t) =>
      t.id === id ? { ...t, body: trimmed } : t
    );
    persist(threads);
    set({ threads, editingThreadId: null });
  },
  setEditing: (id) => set({ editingThreadId: id }),
  setListFilter: (listFilter) => set({ listFilter }),
  resolveThread: (id) => {
    const threads = get().threads.map((t) =>
      t.id === id ? { ...t, resolved: true } : t
    );
    persist(threads);
    set({
      threads,
      lastResolvedId: id,
      openThreadId: get().openThreadId === id ? null : get().openThreadId,
    });
  },
  reopenThread: (id) => {
    const threads = get().threads.map((t) =>
      t.id === id ? { ...t, resolved: false } : t
    );
    persist(threads);
    set({
      threads,
      lastResolvedId: get().lastResolvedId === id ? null : get().lastResolvedId,
    });
  },
  undoResolve: () => {
    const id = get().lastResolvedId;
    if (id) get().reopenThread(id);
  },
  toggleResolved: (id) => {
    const current = get().threads.find((t) => t.id === id);
    if (!current) return;
    if (current.resolved) get().reopenThread(id);
    else get().resolveThread(id);
  },
  deleteThread: (id) => {
    const threads = get().threads.filter((t) => t.id !== id);
    persist(threads);
    set({
      threads,
      openThreadId: get().openThreadId === id ? null : get().openThreadId,
      editingThreadId:
        get().editingThreadId === id ? null : get().editingThreadId,
    });
  },
}));

export default useCommentStore;
