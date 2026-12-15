import { afterEach, beforeEach, expect, test, vi } from "vitest";

const fetchMock = vi.fn();
const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const jwt = (p: Record<string, unknown>) => `${b64({ alg: "none" })}.${b64(p)}.sig`;

function reply(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

async function start(url: string) {
  history.replaceState(null, "", url);
  const { bootstrap } = await import("../../../app/bootstrap");
  const { unmount } = await import("svelte");
  const app = bootstrap(document.getElementById("root")!);
  await vi.waitFor(() => expect(document.querySelector("form.login-form")).not.toBeNull());
  return () => unmount(app);
}

function type(selector: string, value: string): void {
  const input = document.querySelector<HTMLInputElement>(selector)!;
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

function submit(): void {
  document.querySelector<HTMLFormElement>("form.login-form")!.requestSubmit();
}

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  sessionStorage.clear();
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

test("an admin login posts the form and opens /", async () => {
  const token = jwt({ sub: "u1" });
  fetchMock.mockResolvedValue(reply(200, { data: { access_token: token, token_type: "bearer", expires_in: 1 }, error: null }));
  const stop = await start("/login");
  type('input[name="email"]', "a@b.test");
  type('input[name="password"]', "secret");
  submit();
  await vi.waitFor(() => expect(location.pathname).toBe("/"));
  expect(localStorage.getItem("ai_gateway_token")).toBe(token);
  const [path, init] = fetchMock.mock.calls[0];
  expect(path).toBe("/api/v1/auth/login");
  expect(JSON.parse(init.body)).toEqual({ email: "a@b.test", password: "secret", remember: true });
  stop();
});

test("AUTH_INVALID_CREDENTIALS shows the translated feedback in the form", async () => {
  fetchMock.mockResolvedValue(reply(401, { data: null, error: { code: "AUTH_INVALID_CREDENTIALS", message: "x" } }));
  const stop = await start("/login");
  const { locale } = await import("../../../shared/i18n/locale.svelte");
  type('input[name="email"]', "a@b.test");
  type('input[name="password"]', "wrong");
  submit();
  await vi.waitFor(() => expect(document.querySelector('[role="alert"]')?.textContent).toBe(locale.feedback("AUTH_INVALID_CREDENTIALS")));
  expect(location.pathname).toBe("/login");
  stop();
});

test("a customer account is refused with a link to the user portal", async () => {
  fetchMock.mockResolvedValue(reply(200, { data: { access_token: jwt({ customer_id: "c1" }), token_type: "bearer", expires_in: 1 }, error: null }));
  const stop = await start("/login");
  const { locale } = await import("../../../shared/i18n/locale.svelte");
  type('input[name="email"]', "a@b.test");
  type('input[name="password"]', "pw");
  submit();
  await vi.waitFor(() => expect(document.querySelector('[role="alert"]')?.textContent).toContain(locale.t("auth.login.notAdmin")));
  const link = document.querySelector<HTMLAnchorElement>('[role="alert"] a')!;
  expect(link.textContent).toBe(locale.t("auth.login.openPortal"));
  expect(link.getAttribute("href")).toBe("https://portal.test");
  expect(localStorage.getItem("ai_gateway_token")).toBeNull();
  expect(sessionStorage.getItem("ai_gateway_token")).toBeNull();
  expect(location.pathname).toBe("/login");
  stop();
});

test("the register link opens the user portal's /register", async () => {
  const stop = await start("/login");
  expect(document.querySelector(".auth-switch-copy a")?.getAttribute("href")).toBe("https://portal.test/register");
  stop();
});

test("without VITE_USER_PORTAL_URL the register copy is hidden", async () => {
  vi.stubEnv("VITE_USER_PORTAL_URL", "");
  const stop = await start("/login");
  const { locale } = await import("../../../shared/i18n/locale.svelte");
  expect(document.querySelector(".auth-switch-copy")).toBeNull();
  expect(document.body.textContent).not.toContain(locale.t("auth.register.link"));
  stop();
});
