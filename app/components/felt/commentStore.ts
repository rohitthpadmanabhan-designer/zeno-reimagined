import { create } from "zustand";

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
  return crypto.randomUUID();
}

function loadThreads(): MapCommentThread[] {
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

function persist(threads: MapCommentThread[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
  } catch {
    /* quota / private mode */
  }
}

interface CommentState {
  threads: MapCommentThread[];
  placing: boolean;
  draftLngLat: { lng: number; lat: number } | null;
  openThreadId: string | null;
  editingThreadId: string | null;
  setPlacing: (placing: boolean) => void;
  startDraft: (lngLat: { lng: number; lat: number }) => void;
  cancelDraft: () => void;
  postThread: (author: string, body: string) => MapCommentThread | null;
  openThread: (id: string | null) => void;
  replyTo: (id: string, author: string, body: string) => void;
  updateBody: (id: string, body: string) => void;
  setEditing: (id: string | null) => void;
  toggleResolved: (id: string) => void;
  deleteThread: (id: string) => void;
}

const useCommentStore = create<CommentState>((set, get) => ({
  threads: loadThreads(),
  placing: false,
  draftLngLat: null,
  openThreadId: null,
  editingThreadId: null,
  setPlacing: (placing) =>
    set({
      placing,
      draftLngLat: placing ? get().draftLngLat : null,
    }),
  startDraft: (lngLat) =>
    set({
      draftLngLat: lngLat,
      placing: false,
      openThreadId: null,
    }),
  cancelDraft: () => set({ draftLngLat: null }),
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
      openThreadId: thread.id,
      placing: true,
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
  toggleResolved: (id) => {
    const threads = get().threads.map((t) =>
      t.id === id ? { ...t, resolved: !t.resolved } : t
    );
    persist(threads);
    set({ threads });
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
