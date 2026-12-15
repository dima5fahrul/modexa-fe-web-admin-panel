import { describe, expect, test } from "vitest";
import { adminNav, defaultExpanded, isPathDisabled, pageNameFor } from "./navigation";

const paths = (smart: boolean) =>
  adminNav(smart).flatMap((g) => g.items.flatMap((i) => [i.to, ...(i.sublinks ?? []).map((s) => s.to)]));

describe("adminNav", () => {
  test("hides the disabled menus and Smart Routing when the module is off", () => {
    const all = paths(false);
    for (const p of ["/models/smart-routing", "/plugins", "/governance", "/guardrails", "/alerting", "/webhooks", "/adaptive-routing"]) {
      expect(all).not.toContain(p);
    }
    expect(all).toEqual([
      "/", "/observability", "/users", "/organizations",
      "/models", "/models/providers", "/models/catalog", "/models/budgets-limits", "/mcp-gateway",
      "/prompt-repository", "/skills-repository", "/settings", "/edge-control", "/cluster-config",
    ]);
  });

  test("shows Smart Routing under models when the module is on", () => {
    const models = adminNav(true).flatMap((g) => g.items).find((i) => i.slug === "models");
    expect(models?.sublinks?.map((s) => s.to)).toContain("/models/smart-routing");
  });

  test("drops the governance group entirely", () => {
    expect(adminNav(true).map((g) => g.title)).not.toContain("nav.section.governance");
  });

  test("home item and icons", () => {
    const [workspace] = adminNav(false);
    expect(workspace.items[0]).toEqual({ slug: "home", title: "home", icon: "home", to: "/", sublinks: null });
    expect(workspace.items[1]).toMatchObject({ slug: "observability", title: "Observability", icon: "activity" });
  });
});

test("isPathDisabled", () => {
  expect(isPathDisabled("/models/smart-routing", true)).toBe(false);
  expect(isPathDisabled("/models/smart-routing", false)).toBe(true);
  expect(isPathDisabled("/models/routing-rules", true)).toBe(true);
  expect(isPathDisabled("/models/catalog", false)).toBe(false);
});

test("defaultExpanded", () => {
  expect(defaultExpanded("models", "/models/catalog")).toBe(true);
  expect(defaultExpanded("models", "/models")).toBe(false);
  expect(defaultExpanded("models", "/")).toBe(false);
});

test("pageNameFor", () => {
  expect(pageNameFor("/")).toEqual({ key: "nav.overview" });
  expect(pageNameFor("/models/catalog")).toEqual({ label: "Model Catalog" });
  expect(pageNameFor("/edge-control")).toEqual({ label: "Edge Control" });
  expect(pageNameFor("/nope")).toEqual({ key: "nav.workspace" });
});
