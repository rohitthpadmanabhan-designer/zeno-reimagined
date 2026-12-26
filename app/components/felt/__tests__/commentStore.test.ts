// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";

import useCommentStore from "../commentStore";

afterEach(() => {
  localStorage.clear();
  useCommentStore.setState({
    threads: [],
    placing: false,
    draftLngLat: null,
    draftBody: "",
    openThreadId: null,
    editingThreadId: null,
    lastResolvedId: null,
  });
});

describe("commentStore", () => {
  it("posts a draft without re-entering place mode", () => {
    useCommentStore.setState({
      threads: [],
      placing: false,
      draftLngLat: { lng: 12, lat: 34 },
      openThreadId: null,
    });
    const thread = useCommentStore
      .getState()
      .postThread("You", "  look here  ");
    expect(thread?.body).toBe("look here");
    expect(useCommentStore.getState().placing).toBe(false);
    expect(useCommentStore.getState().draftLngLat).toBeNull();
    expect(useCommentStore.getState().openThreadId).toBe(thread?.id);
    expect(useCommentStore.getState().draftBody).toBe("");
  });

  it("ignores an empty body", () => {
    useCommentStore.setState({
      draftLngLat: { lng: 1, lat: 2 },
      placing: false,
    });
    expect(useCommentStore.getState().postThread("You", "   ")).toBeNull();
    expect(useCommentStore.getState().draftLngLat).toEqual({ lng: 1, lat: 2 });
  });
});
