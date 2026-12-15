import { describe, expect, it } from "vitest";
import { summaryPath } from "./observabilityRepository";

describe("observability repository", () => {
  it("sends the range as encoded ISO instants", () => {
    const path = summaryPath("2026-12-03T16:05", "2026-12-10T16:05");
    const fromISO = new Date("2026-12-03T16:05").toISOString();
    const toISO = new Date("2026-12-10T16:05").toISOString();
    expect(path).toBe(`/api/v1/observability/summary?from=${encodeURIComponent(fromISO)}&to=${encodeURIComponent(toISO)}`);
    expect(path).toContain("from=2026-12-03T");
    expect(path).toContain("%3A");
  });
});
