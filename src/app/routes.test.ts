import { afterEach, beforeEach, expect, test, vi } from "vitest";

const jwt = (claims: Record<string, unknown>) => `h.${btoa(JSON.stringify(claims)).replace(/=+$/, "")}.s`;

async function start(url: string) {
  localStorage.setItem("ai_gateway_token", jwt({ sub: "usr_admin" }));
  history.replaceState(null, "", url);
  const { bootstrap } = await import("./bootstrap");
  const { unmount } = await import("svelte");
  const app = bootstrap(document.getElementById("root")!);
  return () => unmount(app);
}

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  localStorage.setItem("ai_gateway_lang", "en");
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ data: null, error: null }), { status: 200 })));
  document.body.innerHTML = '<div id="root"></div>';
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  history.replaceState(null, "", "/");
});

test.each(["/governance/roles", "/governance", "/plugins", "/models/routing-rules", "/foo/bar"])("%s redirects to /", async (url) => {
  const stop = await start(url);
  await vi.waitFor(() => expect(location.pathname).toBe("/"));
  await vi.waitFor(() => expect(document.querySelector(".app-nav")).not.toBeNull());
  stop();
});

test("/edge-control stays and shows the module page", async () => {
  const stop = await start("/edge-control");
  await vi.waitFor(() => expect(document.querySelector(".admin-page h1")?.textContent).toBe("Edge Control"));
  expect(location.pathname).toBe("/edge-control");
  expect(document.querySelector(".admin-empty")?.textContent).toBe("This module is not available yet.");
  stop();
});

test("unknown single segment shows module.notFound", async () => {
  const stop = await start("/nope");
  await vi.waitFor(() => expect(document.querySelector(".admin-page p")?.textContent).toBe("Module not found."));
  expect(location.pathname).toBe("/nope");
  stop();
});
