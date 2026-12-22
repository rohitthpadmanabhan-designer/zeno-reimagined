import { describe, expect, it } from "vitest";
import { replyForPrompt, SAMPLE_ZONES, zonesToCsv } from "../workspace-data";

describe("workspace spike data", () => {
  it("exports the sample zones as CSV", () => {
    const csv = zonesToCsv(SAMPLE_ZONES);
    expect(csv.split("\n")).toHaveLength(SAMPLE_ZONES.length + 1);
    expect(csv).toContain("Velachery lake edge");
  });

  it("answers an empty prompt without calling the agent", () => {
    expect(replyForPrompt("   ", SAMPLE_ZONES.length)).toBe(
      "Ask about the zones in view."
    );
  });
});
