import { describe, expect, it } from "vitest";

import {
  clampPointAskPanel,
  formatLatLng,
  withPointAskLocation,
} from "../point-ask";

describe("formatLatLng", () => {
  it("formats southern and eastern hemispheres", () => {
    expect(formatLatLng(-17.0652, 15.1543)).toBe("17.0652°S, 15.1543°E");
  });

  it("formats northern and western hemispheres", () => {
    expect(formatLatLng(13.0418, -80.234)).toBe("13.0418°N, 80.2340°W");
  });
});

describe("withPointAskLocation", () => {
  it("appends a location tag once", () => {
    const first = withPointAskLocation(
      "What has changed here since 2020?",
      1,
      2
    );
    expect(first).toContain("What has changed here since 2020?");
    expect(first).toContain("Location: 1.0000°N, 2.0000°E");
    expect(withPointAskLocation(first, 1, 2)).toBe(first);
  });
});

describe("clampPointAskPanel", () => {
  it("prefers the right of the pin when there is room", () => {
    expect(
      clampPointAskPanel({
        pinX: 200,
        pinY: 200,
        panelW: 320,
        panelH: 120,
        viewportW: 1200,
        viewportH: 800,
      })
    ).toEqual({ left: 212, top: 182 });
  });

  it("flips left and stays inside the viewport near the right edge", () => {
    const pos = clampPointAskPanel({
      pinX: 1100,
      pinY: 40,
      panelW: 320,
      panelH: 200,
      viewportW: 1200,
      viewportH: 800,
    });
    expect(pos.left).toBeGreaterThanOrEqual(12);
    expect(pos.left + 320).toBeLessThanOrEqual(1188);
    expect(pos.top).toBeGreaterThanOrEqual(12);
  });

  it("clamps to the bottom when the pin is near the edge", () => {
    const pos = clampPointAskPanel({
      pinX: 100,
      pinY: 780,
      panelW: 320,
      panelH: 240,
      viewportW: 1200,
      viewportH: 800,
    });
    expect(pos.top + 240).toBeLessThanOrEqual(788);
  });
});
