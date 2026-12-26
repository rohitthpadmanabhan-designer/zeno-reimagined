import type { MapCommentThread } from "./commentStore";

export const COMMENTS_SHARE_PARAM = "hzc";
export const COMMENT_FOCUS_PARAM = "comment";

function toBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64Url(value: string): string {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const pad =
    padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
  const binary = atob(padded + pad);
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeComments(threads: MapCommentThread[]): string {
  return toBase64Url(JSON.stringify(threads));
}

export function decodeComments(raw: string): MapCommentThread[] {
  try {
    const parsed = JSON.parse(fromBase64Url(raw)) as MapCommentThread[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (thread) =>
        thread &&
        typeof thread.id === "string" &&
        typeof thread.lng === "number" &&
        typeof thread.lat === "number" &&
        typeof thread.body === "string"
    );
  } catch {
    return [];
  }
}

export function commentsFromSearch(search: string): MapCommentThread[] {
  const raw = new URLSearchParams(
    search.startsWith("?") ? search.slice(1) : search
  ).get(COMMENTS_SHARE_PARAM);
  return raw ? decodeComments(raw) : [];
}

export function commentsShareHref(
  href: string,
  threads: MapCommentThread[],
  focusId?: string | null
): string {
  const url = new URL(href);
  if (threads.length === 0) {
    url.searchParams.delete(COMMENTS_SHARE_PARAM);
  } else {
    url.searchParams.set(COMMENTS_SHARE_PARAM, encodeComments(threads));
  }
  if (focusId) url.searchParams.set(COMMENT_FOCUS_PARAM, focusId);
  else url.searchParams.delete(COMMENT_FOCUS_PARAM);
  return url.toString();
}

export function focusedCommentId(search: string): string | null {
  return (
    new URLSearchParams(search.startsWith("?") ? search.slice(1) : search).get(
      COMMENT_FOCUS_PARAM
    ) || null
  );
}

export function mergeCommentThreads(
  local: MapCommentThread[],
  shared: MapCommentThread[]
): MapCommentThread[] {
  const byId = new Map(local.map((thread) => [thread.id, thread]));
  for (const thread of shared) {
    if (!byId.has(thread.id)) byId.set(thread.id, thread);
  }
  return [...byId.values()];
}
