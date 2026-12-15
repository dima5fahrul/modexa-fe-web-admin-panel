import { describe, expect, it } from "vitest";
import * as paths from "./apiPaths";

const SOURCES = import.meta.glob<string>(["/src/features/**/*.ts", "/src/features/**/*.svelte", "!**/*.test.ts"], {
  query: "?raw",
  import: "default",
  eager: true,
});

// Shared application modules (one accessor that several features call, e.g. meConfig).
const SHARED_READERS = import.meta.glob<string>(["/src/shared/application/*.ts", "!**/*.test.ts"], {
  query: "?raw",
  import: "default",
  eager: true,
});

describe("shared API paths", () => {
  it("the literal check sees every quote style", () => {
    const quoted = (p: string) => new RegExp(`["'\`]${p.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}(["'\`?]|\\$\\{)`);
    const re = quoted("/api/v1/providers");
    for (const src of ['"/api/v1/providers"', "'/api/v1/providers'", "`/api/v1/providers`", "`/api/v1/providers?x=1`", "`/api/v1/providers${id}`"]) expect(re.test(src), src).toBe(true);
    expect(re.test('"/api/v1/providers/abc"')).toBe(false);
  });

  it("no feature defines its own literal for a path shared across features (use shared/data/apiPaths)", () => {
    // Double-quoted, single-quoted and template literals (a template may go on with `${...}` or a query).
    const quoted = (p: string) => new RegExp(`["'\`]${p.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}(["'\`?]|\\$\\{)`);
    const shared = Object.values(paths).map(quoted);
    expect(shared.length).toBeGreaterThan(0);
    expect(Object.keys(SOURCES).length).toBeGreaterThan(100);
    const offenders = Object.entries(SOURCES).filter(([, src]) => shared.some((re) => re.test(src))).map(([f]) => f);
    expect(offenders).toEqual([]);
  });

  it("every shared path is read by at least two features (a shared accessor counts as two)", () => {
    const featureOf = (file: string) => file.split("/")[3];
    for (const [name, path] of Object.entries(paths)) {
      const reads = (src: string) => new RegExp(`\\b${name}\\b`).test(src);
      const files = Object.entries(SOURCES).filter(([, src]) => reads(src)).map(([f]) => f);
      const viaShared = Object.values(SHARED_READERS).some(reads) ? 2 : 0;
      const readers = Math.max(new Set(files.map(featureOf)).size, viaShared);
      expect(readers, `${name} (${path})`).toBeGreaterThanOrEqual(2);
    }
  });
});
