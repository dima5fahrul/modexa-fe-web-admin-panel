import { describe, expect, it } from "vitest";
import { defaultRange, isValidRange } from "./observability";

describe("observability domain", () => {
  const now = new Date(2026, 11, 10, 16, 5, 30);
  it("gives datetime-local values in local wall-clock time", () => {
    const range = defaultRange(now);
    expect(range.to.length).toBe(16);
    expect(range.to).toBe("2026-12-10T16:05");
  });
  it("starts the range 7 wall-clock days before its end", () => {
    expect(defaultRange(now).from).toBe("2026-12-03T16:05");
  });
  it("rejects empty, unparsable and reversed ranges", () => {
    expect(isValidRange("2026-12-03T16:05", "2026-12-10T16:05")).toBe(true);
    expect(isValidRange("", "2026-12-10T16:05")).toBe(false);
    expect(isValidRange("nope", "2026-12-10T16:05")).toBe(false);
    expect(isValidRange("2026-12-10T16:05", "2026-12-10T16:05")).toBe(false);
  });
});
