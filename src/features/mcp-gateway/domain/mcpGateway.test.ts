import { describe, expect, it } from "vitest";
import { filterCatalog, healthKind, splitList } from "./mcpGateway";

describe("healthKind", () => {
  it("keeps healthy and unhealthy, anything else is unknown", () => {
    expect(healthKind("healthy")).toBe("healthy");
    expect(healthKind("unhealthy")).toBe("unhealthy");
    expect(healthKind("degraded")).toBe("unknown");
    expect(healthKind("")).toBe("unknown");
  });
});

describe("filterCatalog", () => {
  const e = (name: string, transport: string, tier: string, categories: string[] = []) => ({ name, description: `${name} desc`, transport, tier, categories });
  const items = [e("GitHub", "http", "official", ["dev"]), e("Files", "stdio", "community", ["storage"])];
  it("filters by transport, tier and the trimmed lowercase needle over name, description and categories", () => {
    expect(filterCatalog(items, "", "", "").length).toBe(2);
    expect(filterCatalog(items, "", "stdio", "").map((x) => x.name)).toEqual(["Files"]);
    expect(filterCatalog(items, "", "", "official").map((x) => x.name)).toEqual(["GitHub"]);
    expect(filterCatalog(items, "  STORAGE ", "", "").map((x) => x.name)).toEqual(["Files"]);
  });
});

describe("splitList", () => {
  it("splits on commas and drops blanks", () => {
    expect(splitList(" a, b ,, ")).toEqual(["a", "b"]);
  });
});
