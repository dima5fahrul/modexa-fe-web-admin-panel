import { afterEach, beforeEach, expect, test, vi } from "vitest";

// Gate of /models/smart-routing (P:pages/SmartRoutingGate.tsx), mounted through the real router.
// The page itself is stubbed (a Svelte 5 component is a function of (anchor, props)).
vi.mock("../../home/ui/HomePage.svelte", () => ({ default: () => {} }));
// The view stub counts its mounts, so "module on" can assert the page content really renders.
const view = vi.hoisted(() => ({ mounts: 0 }));
vi.mock("./SmartRoutingView.svelte", () => ({ default: () => { view.mounts++; } }));

const fetchMock = vi.fn();
const jwt = (claims: Record<string, unknown>) => `h.${btoa(JSON.stringify(claims)).replace(/=+$/, "")}.s`;
const config = (smart: boolean) => ({ gateway_base_url: "https://gw", smart_routing_module: smart, smart_routing: false });

function serve(data: Record<string, unknown>, hang = false): void {
  fetchMock.mockImplementation((path: string) => {
    const key = String(path).split("?")[0];
    if (hang && key === "/api/v1/me/config") return new Promise(() => {});
    if (!(key in data)) return Promise.resolve(new Response(JSON.stringify({ data: null, error: { code: "INTERNAL", message: key } }), { status: 500 }));
    return Promise.resolve(new Response(JSON.stringify({ data: data[key], error: null }), { status: 200, headers: { "Content-Type": "application/json" } }));
  });
}

async function start() {
  localStorage.setItem("ai_gateway_token", jwt({ sub: "usr_admin" }));
  history.replaceState(null, "", "/models/smart-routing");
  const { bootstrap } = await import("../../../app/bootstrap");
  const { unmount } = await import("svelte");
  const app = bootstrap(document.getElementById("root")!);
  await vi.waitFor(() => expect(document.querySelector(".app-nav")).not.toBeNull());
  return () => unmount(app);
}

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  fetchMock.mockReset();
  view.mounts = 0;
  vi.stubGlobal("fetch", fetchMock);
  document.body.innerHTML = '<div id="root"></div>';
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  history.replaceState(null, "", "/");
});

test("module off: redirects to / with replace", async () => {
  serve({ "/api/v1/me/config": config(false) });
  const before = history.length;
  const stop = await start();
  await vi.waitFor(() => expect(location.pathname).toBe("/"));
  expect(history.length).toBe(before);
  stop();
});

test("config fails (500): redirects to /", async () => {
  serve({});
  const stop = await start();
  await vi.waitFor(() => expect(location.pathname).toBe("/"));
  stop();
});

test("config loading: a list skeleton, no redirect", async () => {
  serve({}, true);
  const stop = await start();
  await vi.waitFor(() => expect(document.querySelector("#main-content .skel-stack")).not.toBeNull());
  expect(location.pathname).toBe("/models/smart-routing");
  stop();
});

test("module on: stays on the page", async () => {
  serve({ "/api/v1/me/config": config(true) });
  const stop = await start();
  await vi.waitFor(() => expect(document.querySelector('.app-nav a[href="/models/smart-routing"]')).not.toBeNull());
  await vi.waitFor(() => expect(document.querySelector("#main-content .skel-stack")).toBeNull());
  await vi.waitFor(() => expect(view.mounts).toBe(1));
  expect(location.pathname).toBe("/models/smart-routing");
  stop();
});
