import { describe, expect, it } from "vitest";

import { withAreaAskName } from "../point-ask";

describe("withAreaAskName", () => {
  it("appends an area tag once", () => {
    const first = withAreaAskName("What has changed since 2020?", "India");
    expect(first).toBe("What has changed since 2020?\n\nArea: India");
    expect(withAreaAskName(first, "India")).toBe(first);
  });
});
