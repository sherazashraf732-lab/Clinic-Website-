import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("keeps a custom font size when a text colour follows it", () => {
    const result = cn("text-display-xl", "text-ink");
    expect(result).toContain("text-display-xl");
    expect(result).toContain("text-ink");
  });

  it("still lets a later font size win", () => {
    expect(cn("text-display-xl", "text-heading")).toBe("text-heading");
  });

  it("still merges ordinary text colours", () => {
    expect(cn("text-ink", "text-bone")).toBe("text-bone");
  });
});
