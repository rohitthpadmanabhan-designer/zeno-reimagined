import { describe, expect, it } from "vitest";

import type { MapCommentThread } from "../commentStore";
import {
  commentsFromSearch,
  commentsShareHref,
  decodeComments,
  encodeComments,
  mergeCommentThreads,
} from "../comments-share";

const thread = (id: string, body = "hello"): MapCommentThread => ({
  id,
  number: 1,
  lng: 13.2,
  lat: -8.8,
  author: "You",
  body,
  createdAt: 1,
  resolved: false,
  replies: [],
});

describe("comments share payload", () => {
  it("round-trips threads through the share param", () => {
    const encoded = encodeComments([thread("a")]);
    expect(decodeComments(encoded)[0]?.id).toBe("a");
    const href = commentsShareHref(
      "https://horizon.test/app",
      [thread("a")],
      "a"
    );
    expect(commentsFromSearch(new URL(href).search)[0]?.id).toBe("a");
    expect(new URL(href).searchParams.get("comment")).toBe("a");
  });

  it("merges shared threads without overwriting local ones", () => {
    const merged = mergeCommentThreads(
      [thread("local", "mine")],
      [thread("local", "theirs"), thread("shared")]
    );
    expect(merged.map((t) => t.id)).toEqual(["local", "shared"]);
    expect(merged[0]?.body).toBe("mine");
  });
});
