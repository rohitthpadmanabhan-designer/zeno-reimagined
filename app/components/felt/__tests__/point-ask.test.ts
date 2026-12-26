import { describe, expect, it } from "vitest";

import { splitAreaAskTag, withAreaAskName } from "../point-ask";

describe("withAreaAskName", () => {
  it("appends an area tag once", () => {
    const first = withAreaAskName("What has changed since 2020?", "India");
    expect(first).toBe("What has changed since 2020?\n\nArea: India");
    expect(withAreaAskName(first, "India")).toBe(first);
  });
});

describe("splitAreaAskTag", () => {
  it("splits the area tag from the visible prompt", () => {
    expect(
      splitAreaAskTag("Hey what kind of animals found here.\n\nArea: Angola")
    ).toEqual({
      body: "Hey what kind of animals found here.",
      areaName: "Angola",
    });
  });

  it("returns the original message when no area tag is present", () => {
    expect(splitAreaAskTag("Just a question")).toEqual({
      body: "Just a question",
      areaName: null,
    });
  });
});
