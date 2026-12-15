import { afterEach, beforeEach, expect, test, vi } from "vitest";

// The shell cases visit / and /models/catalog: stub those lazy pages so these tests cover only the
// shell and never pay for (or depend on) a real feature page.
// A Svelte 5 component is a function of (anchor, props); this one renders nothing.
vi.mock("../../home/ui/HomePage.svelte", () => ({ default: () => {} }));
vi.mock("../../model-catalog/ui/ModelCatalogPage.svelte", () => ({ default: () => {} }));

const fetchMock = vi.fn();
const jwt = (claims: Record<string, unknown>) => `h.${btoa(JSON.stringify(claims)).replace(/=+$/, "")}.s`;
const ADMIN_TOKEN = jwt({ sub: "usr_admin" });
const config = (smart: boolean) => ({ gateway_base_url: "https://gw", smart_routing_module: smart, smart_routing: false });

function serve(data: Record<string, unknown>): void {
  fetchMock.mockImplementation(async (path: string) => {
    const key = String(path).split("?")[0];
    if (!(key in data)) return new Response(JSON.stringify({ data: null, error: { code: "INTERNAL", message: key } }), { status: 500 });
    return new Response(JSON.stringify({ data: data[key], error: null }), { status: 200, headers: { "Content-Type": "application/json" } });
  });
}

async function start(url: string) {
  localStorage.setItem("ai_gateway_token", ADMIN_TOKEN);
  history.replaceState(null, "", url);
  const { bootstrap } = await import("../../../app/bootstrap");
  const { unmount } = await import("svelte");
  const app = bootstrap(document.getElementById("root")!);
  await vi.waitFor(() => expect(document.querySelector(".app-nav")).not.toBeNull());
  return () => unmount(app);
}

const $ = (s: string) => document.querySelector<HTMLElement>(s);
const navPaths = () => [...document.querySelectorAll<HTMLAnchorElement>(".app-nav a")].map((a) => a.getAttribute("href"));

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem("ai_gateway_lang", "en");
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("VITE_USER_PORTAL_URL", "https://portal.test/");
  document.body.innerHTML = '<div id="root"></div>';
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  document.body.innerHTML = "";
  history.replaceState(null, "", "/");
});

test("admin menu with Smart Routing, active sublink, breadcrumb, footers", async () => {
  serve({ "/api/v1/me/config": config(true) });
  const stop = await start("/models/catalog");
  await vi.waitFor(() => expect(navPaths()).toContain("/models/smart-routing"));
  expect(navPaths()).toEqual([
    "/", "/observability", "/users", "/organizations",
    "/models/providers", "/models/catalog", "/models/budgets-limits", "/models/smart-routing",
    "/mcp-gateway", "/prompt-repository", "/skills-repository", "/settings", "/edge-control", "/cluster-config",
  ]);
  expect($('[aria-current="page"]')?.className).toBe("app-nav-sublink active");
  expect($(".app-nav-toggle")?.className).toBe("app-nav-link app-nav-toggle active");
  expect($(".app-nav-toggle")?.getAttribute("aria-expanded")).toBe("true");
  expect($(".app-breadcrumb strong")?.textContent).toBe("Model Catalog");
  expect($("a.app-collapse-toggle")?.getAttribute("href")).toBe("https://portal.test");
  expect($("a.app-collapse-toggle")?.textContent?.trim()).toBe("Open user dashboard (preview)");
  expect([...document.querySelectorAll(".app-footer-links a")].map((a) => a.textContent)).toEqual(["Observability", "Settings"]);
  expect($(".app-user-chip")).toBeNull();
  stop();
});

test("config 500: the shell renders without Smart Routing", async () => {
  serve({});
  const stop = await start("/models/catalog");
  // Wait until the config query has settled as failed, then let the shell re-render once.
  const { queryClient } = await import("../../../shared/application/queryClient");
  await vi.waitFor(() => expect(queryClient.getQueryState(["api", "/api/v1/me/config"])?.status).toBe("error"));
  await (await import("svelte")).tick();
  expect(navPaths()).toContain("/models/catalog");
  expect(navPaths()).not.toContain("/models/smart-routing");
  stop();
});

test("the models toggle closes and opens the submenu; no portal link without the env", async () => {
  vi.stubEnv("VITE_USER_PORTAL_URL", "");
  serve({ "/api/v1/me/config": config(false) });
  const stop = await start("/");
  expect($(".app-breadcrumb strong")?.textContent).toBe("Overview");
  expect($("#submenu-models")).toBeNull();
  $(".app-nav-toggle")!.click();
  await vi.waitFor(() => expect($("#submenu-models")).not.toBeNull());
  expect(JSON.parse(localStorage.getItem("ai_gateway_sidebar_expanded")!)).toEqual({ models: true });
  expect($(".app-collapse-toggle")).toBeNull();
  stop();
});

test("collapse is remembered; mobile menu closes on Escape", async () => {
  serve({ "/api/v1/me/config": config(false) });
  const stop = await start("/");
  $(".app-brand-collapse")!.click();
  await vi.waitFor(() => expect($(".app-sidebar")?.classList.contains("collapsed")).toBe(true));
  expect(localStorage.getItem("ai_gateway_sidebar_collapsed")).toBe("1");
  $(".app-menu-toggle")!.click();
  await vi.waitFor(() => expect($(".app-sidebar")?.classList.contains("open")).toBe(true));
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  await vi.waitFor(() => expect($(".app-sidebar")?.classList.contains("open")).toBe(false));
  expect(document.activeElement).toBe($(".app-menu-toggle"));
  stop();
});

test("log out clears the token and goes to the login page", async () => {
  const goTo = vi.fn();
  vi.doMock("../../../shared/data/browser", () => ({ goTo, reloadPage: vi.fn() }));
  serve({ "/api/v1/me/config": config(false) });
  const stop = await start("/");
  $(".app-logout-button")!.click();
  expect(localStorage.getItem("ai_gateway_token")).toBeNull();
  expect(goTo).toHaveBeenCalledWith("/login");
  stop();
  vi.doUnmock("../../../shared/data/browser");
});

test("a token change in another tab reloads the page", async () => {
  const reloadPage = vi.fn();
  vi.doMock("../../../shared/data/browser", () => ({ goTo: vi.fn(), reloadPage }));
  serve({ "/api/v1/me/config": config(false) });
  const stop = await start("/");
  window.dispatchEvent(new StorageEvent("storage", { key: "ai_gateway_token", oldValue: ADMIN_TOKEN, newValue: null }));
  expect(reloadPage).toHaveBeenCalledTimes(1);
  stop();
  vi.doUnmock("../../../shared/data/browser");
});
