import { afterEach, beforeEach, expect, test, vi } from "vitest";

const jwt = (claims: Record<string, unknown>) => `h.${btoa(JSON.stringify(claims)).replace(/=+$/, "")}.s`;

async function start(url: string, signedIn = true) {
  if (signedIn) localStorage.setItem("ai_gateway_token", jwt({ sub: "usr_admin" }));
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

const REDIRECTS = [
  "/governance/roles", "/governance", "/plugins", "/models/routing-rules", "/foo/bar",
  "/models/complexity-router", "/models/pricing-overrides", "/adaptive-routing", "/webhooks", "/guardrails", "/alerting",
];

// history.length stays the same: the redirect replaces the entry (P: <Navigate to="/" replace />).
test.each(REDIRECTS)("%s redirects to / with replace", async (url) => {
  const before = history.length;
  const stop = await start(url);
  await vi.waitFor(() => expect(location.pathname).toBe("/"));
  expect(history.length).toBe(before);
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

test("/login signed out shows the login page, not the *slug module page", async () => {
  const stop = await start("/login", false);
  await vi.waitFor(() => expect(document.querySelector(".login-page .login-form")).not.toBeNull());
  expect(document.querySelector(".app-nav")).toBeNull();
  expect(location.pathname).toBe("/login");
  stop();
});

test("/login signed in still shows the login page (like P), not the *slug module page", async () => {
  const stop = await start("/login");
  await vi.waitFor(() => expect(document.querySelector(".login-page .login-form")).not.toBeNull());
  expect(document.querySelector(".app-nav")).toBeNull();
  expect(location.pathname).toBe("/login");
  stop();
});

test("signed out, an admin page goes to /login with replace", async () => {
  const before = history.length;
  const stop = await start("/users", false);
  await vi.waitFor(() => expect(location.pathname).toBe("/login"));
  expect(history.length).toBe(before);
  await vi.waitFor(() => expect(document.querySelector(".login-page")).not.toBeNull());
  stop();
});

test("trailing slash: /edge-control/ shows the module page", async () => {
  const stop = await start("/edge-control/");
  await vi.waitFor(() => expect(document.querySelector(".admin-page h1")?.textContent).toBe("Edge Control"));
  expect(location.pathname.replace(/\/$/, "")).toBe("/edge-control");
  stop();
});
