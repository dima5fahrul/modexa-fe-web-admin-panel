import { afterEach, beforeEach, expect, test, vi } from "vitest";

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
});

afterEach(() => vi.restoreAllMocks());

const load = async () => (await import("./sidebar.svelte")).sidebar;

test("reads and writes the prototype's storage keys", async () => {
  localStorage.setItem("ai_gateway_sidebar_expanded", JSON.stringify({ models: false }));
  localStorage.setItem("ai_gateway_sidebar_collapsed", "1");
  const sidebar = await load();
  expect(sidebar.collapsed).toBe(true);
  expect(sidebar.isExpanded("models", "/models/catalog")).toBe(false);
  sidebar.setCollapsed(false);
  expect(localStorage.getItem("ai_gateway_sidebar_collapsed")).toBe("0");
  sidebar.toggle("models", "/models/catalog");
  expect(sidebar.isExpanded("models", "/")).toBe(true);
  expect(JSON.parse(localStorage.getItem("ai_gateway_sidebar_expanded")!)).toEqual({ models: true });
});

test("without a stored value a section follows the path", async () => {
  const sidebar = await load();
  expect(sidebar.isExpanded("models", "/models/catalog")).toBe(true);
  expect(sidebar.isExpanded("models", "/")).toBe(false);
  sidebar.toggle("models", "/models/catalog");
  expect(sidebar.isExpanded("models", "/models/catalog")).toBe(false);
});

test("toggling while collapsed opens the sidebar and the section", async () => {
  localStorage.setItem("ai_gateway_sidebar_collapsed", "1");
  localStorage.setItem("ai_gateway_sidebar_expanded", JSON.stringify({ models: true }));
  const sidebar = await load();
  sidebar.toggle("models", "/");
  expect(sidebar.collapsed).toBe(false);
  expect(sidebar.isExpanded("models", "/")).toBe(true);
});

test("blocked storage: the sidebar still opens and closes sections", async () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
  const sidebar = await load();
  expect(sidebar.collapsed).toBe(false);
  expect(sidebar.isExpanded("models", "/")).toBe(false);
  sidebar.toggle("models", "/");
  expect(sidebar.isExpanded("models", "/")).toBe(true);
  sidebar.toggle("models", "/");
  expect(sidebar.isExpanded("models", "/")).toBe(false);
});

test.each(["null", "[1,2]", "42", '"text"', "{bad"])("stored expanded %s is ignored without crashing", async (raw) => {
  localStorage.setItem("ai_gateway_sidebar_expanded", raw);
  const sidebar = await load();
  expect(sidebar.isExpanded("models", "/models/catalog")).toBe(true);
  expect(sidebar.isExpanded("models", "/")).toBe(false);
  sidebar.toggle("models", "/");
  expect(sidebar.isExpanded("models", "/")).toBe(true);
});
