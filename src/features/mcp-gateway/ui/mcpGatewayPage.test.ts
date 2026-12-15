import { afterEach, beforeEach, expect, test, vi } from "vitest";

// P:pages/MCPGatewayPage.tsx mounted through the real router at /mcp-gateway.
const fetchMock = vi.fn();
const jwt = (claims: Record<string, unknown>) => `h.${btoa(JSON.stringify(claims)).replace(/=+$/, "")}.s`;
const server = { id: "srv-1", name: "GitHub", endpoint_url: "https://gh/mcp", auth_type: "none", status: "active", transport: "http", command: "", args: [],
  credential_mode: "per_user", credential_fields: [], has_shared_credentials: false, tools_allow: [], tools_deny: [], health_status: "healthy",
  health_checked_at: null, health_error: "", catalog_entry_id: null };

function serve(data: Record<string, unknown>): void {
  fetchMock.mockImplementation((path: string) => {
    const key = String(path).split("?")[0];
    if (!(key in data)) return Promise.resolve(new Response(JSON.stringify({ data: null, error: { code: "MCP_DOWN", message: "boom" } }), { status: 500 }));
    return Promise.resolve(new Response(JSON.stringify({ data: data[key], error: null }), { status: 200, headers: { "Content-Type": "application/json" } }));
  });
}

async function start() {
  localStorage.setItem("ai_gateway_token", jwt({ sub: "usr_admin" }));
  localStorage.setItem("ai_gateway_lang", "en");
  history.replaceState(null, "", "/mcp-gateway");
  const { bootstrap } = await import("../../../app/bootstrap");
  const { unmount } = await import("svelte");
  const app = bootstrap(document.getElementById("root")!);
  await vi.waitFor(() => expect(document.querySelector(".mcp-tabs")).not.toBeNull());
  return () => unmount(app);
}

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  document.body.innerHTML = '<div id="root"></div>';
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  history.replaceState(null, "", "/");
});

const tabs = () => [...document.querySelectorAll<HTMLButtonElement>(".mcp-tab")];

test("five tabs, Catalog first; the servers tab lists the workspace servers", async () => {
  serve({ "/api/v1/mcp-servers": [server], "/api/v1/mcp-settings": { can_manage: true }, "/api/v1/mcp-catalog": [] });
  const stop = await start();
  expect(tabs().map((t) => t.textContent)).toEqual(["Catalog", "Workspace servers", "Sessions", "Virtual MCPs", "Settings"]);
  expect(tabs()[0].getAttribute("aria-selected")).toBe("true");
  await vi.waitFor(() => expect(document.querySelector(".admin-empty")?.textContent).toBe("No catalog entries match."));
  // Deliberate fixed wait (not flaky): this is the notifyOnChangeProps regression test, so the servers
  // answer must have arrived well before the tab first reads the resource. Do not replace it with waitFor.
  await new Promise((r) => setTimeout(r, 100));
  tabs()[1].click();
  await vi.waitFor(() => expect(document.querySelector(".admin-table tbody td")?.textContent).toContain("GitHub"));
  expect(document.querySelectorAll(".admin-actions button")).toHaveLength(5);
  stop();
});

test("a servers load failure fills the page error; null lists are empty", async () => {
  serve({ "/api/v1/mcp-catalog": null });
  const stop = await start();
  await vi.waitFor(() => expect(document.querySelector(".admin-page > .admin-error")?.textContent).toMatch(/: boom$/));
  tabs()[1].click();
  await vi.waitFor(() => expect(document.querySelector(".admin-empty")?.textContent).toBe("No MCP servers yet. Add one from the Catalog tab."));
  expect(document.querySelector(".mcp-toolbar .admin-button")).toBeNull();
  stop();
});

const mcpSettings = { tool_call_timeout_sec: 30, max_concurrent_sessions: 10, session_idle_ttl_sec: 900, allowed_transports: ["http"],
  health_check_interval_sec: 300, stdio_enabled: false, stdio_allowed_commands: ["npx"], allow_private_network: false };
const typeInto = (el: HTMLInputElement, v: string) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); };

test("settings inputs rewrite the DOM like P's controlled inputs", async () => {
  serve({ "/api/v1/mcp-servers": [], "/api/v1/mcp-catalog": [],
    "/api/v1/mcp-settings": { settings: mcpSettings, platform_fields_editable: true, can_manage: true } });
  const stop = await start();
  tabs()[4].click();
  await vi.waitFor(() => expect(document.querySelector(".mcp-settings-grid")).not.toBeNull());
  const timeout = document.querySelector<HTMLInputElement>('.mcp-settings-grid input[type="number"]')!;
  typeInto(timeout, "");
  expect(timeout.value).toBe("0");
  typeInto(timeout, "45");
  expect(timeout.value).toBe("45");
  const allow = [...document.querySelectorAll<HTMLInputElement>("fieldset input:not([type])")][0];
  typeInto(allow, "npx,");
  expect(allow.value).toBe("npx");
  typeInto(allow, "npx, uvx");
  expect(allow.value).toBe("npx, uvx");
  stop();
});

test("sessions: empty text after a failed load; revoked rows have no actions", async () => {
  serve({ "/api/v1/mcp-servers": [], "/api/v1/mcp-catalog": [], "/api/v1/mcp-settings": { can_manage: true } });
  let stop = await start();
  tabs()[2].click();
  await vi.waitFor(() => expect(document.querySelector(".admin-empty")?.textContent).toBe("No sessions yet. Connect to a server first."));
  expect(document.querySelector(".admin-page > .admin-error")?.textContent).toMatch(/: boom$/);
  stop();
  vi.resetModules();
  document.body.innerHTML = '<div id="root"></div>';
  const ses = { id: "s1", server_name: "GitHub", user_email: "a@b", status: "revoked", live: false, call_count: 1, last_used_at: null, last_error: "", credential_keys: [] };
  serve({ "/api/v1/mcp-servers": [], "/api/v1/mcp-catalog": [], "/api/v1/mcp-settings": { can_manage: true }, "/api/v1/mcp-sessions": [ses] });
  stop = await start();
  tabs()[2].click();
  await vi.waitFor(() => expect(document.querySelector(".admin-table tbody td")?.textContent).toBe("GitHub"));
  expect(document.querySelectorAll(".admin-actions button")).toHaveLength(0);
  expect([...document.querySelectorAll(".admin-table tbody td")].map((t) => t.textContent)[5]).toBe("-");
  stop();
});

// P reads each list once when its tab mounts; the tab's first load() joins the resource's own mount
// request instead of cancelling it and asking again.
test("opening Sessions, Virtual and Settings reads each list once per mount", async () => {
  serve({ "/api/v1/mcp-servers": [], "/api/v1/mcp-catalog": [], "/api/v1/mcp-sessions": [], "/api/v1/virtual-mcps": [],
    "/api/v1/mcp-settings": { settings: mcpSettings, platform_fields_editable: true, can_manage: true } });
  const stop = await start();
  const calls = (path: string) => fetchMock.mock.calls.filter(([p]) => String(p).split("?")[0] === path).length;
  await vi.waitFor(() => expect(calls("/api/v1/mcp-settings")).toBe(1));
  tabs()[2].click();
  await vi.waitFor(() => expect(calls("/api/v1/mcp-sessions")).toBe(1));
  await new Promise((r) => setTimeout(r, 50));
  tabs()[3].click();
  await vi.waitFor(() => expect(calls("/api/v1/virtual-mcps")).toBe(1));
  tabs()[4].click();
  await vi.waitFor(() => expect(document.querySelector(".mcp-settings-grid")).not.toBeNull());
  await new Promise((r) => setTimeout(r, 50));
  expect(calls("/api/v1/mcp-sessions")).toBe(1);
  expect(calls("/api/v1/virtual-mcps")).toBe(1);
  // One read by the page on open, one by the Settings tab on its mount (as in P).
  expect(calls("/api/v1/mcp-settings")).toBe(2);
  stop();
});
