import { describe, expect, it } from "vitest";
import * as paths from "./apiPaths";

const SOURCES = import.meta.glob<string>(["/src/features/**/*.ts", "/src/features/**/*.svelte", "!**/*.test.ts"], {
  query: "?raw",
  import: "default",
  eager: true,
});

describe("shared API paths", () => {
  it("no feature defines its own literal for a path shared across features (use shared/data/apiPaths)", () => {
    const shared = Object.values(paths).map((p) => `"${p}"`);
    expect(shared.length).toBeGreaterThan(0);
    expect(Object.keys(SOURCES).length).toBeGreaterThan(100);
    const offenders = Object.entries(SOURCES).filter(([, src]) => shared.some((s) => src.includes(s))).map(([f]) => f);
    expect(offenders).toEqual([]);
  });

  it("every shared path is read by at least two feature modules", () => {
    for (const [name, path] of Object.entries(paths)) {
      const readers = Object.entries(SOURCES).filter(([, src]) => new RegExp(`\\b${name}\\b`).test(src)).length;
      expect(readers, `${name} (${path})`).toBeGreaterThanOrEqual(2);
    }
  });
});
