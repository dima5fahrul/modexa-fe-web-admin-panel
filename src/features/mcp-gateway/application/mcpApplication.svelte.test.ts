import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { queryClient } from "../../../shared/application/queryClient";
import { locale } from "../../../shared/i18n/locale.svelte";
import { inRoot } from "../../../test/inRoot.svelte";
import type { CatalogEntry, MCPServer } from "../domain/mcpGateway";
import { createMcpGateway } from "./mcpGateway.svelte";
import { createAddServerForm, createToolsRunner } from "./serverModals.svelte";
import { createServersTab } from "./serversTab.svelte";

// Application flows of P:pages/MCPGatewayPage.tsx (servers tab, tools runner, add server, onAdded).
const fetchMock = vi.fn();
const json = (data: unknown, status = 200, error: unknown = null) =>
  new Response(JSON.stringify({ data, error }), { status, headers: { "Content-Type": "application/json" } });
const fail = (code: string, message: string, status = 502) => json(null, status, { code, message });
type Handler = (method: string, path: string, body: unknown) => Response | undefined;
let handler: Handler = () => undefined;

const server = { id: "s1", name: "GitHub", status: "active", credential_fields: [], tools_allow: [], tools_deny: [] } as unknown as MCPServer;
const requests = (method: string) => fetchMock.mock.calls
  .filter(([, init]) => (init?.method ?? "GET") === method)
  .map(([p, init]) => ({ path: String(p), body: init?.body ? JSON.parse(String(init.body)) : undefined }));

beforeEach(() => {
  handler = () => undefined;
  fetchMock.mockImplementation(async (path: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    const key = String(path).split("?")[0];
    return handler(method, key, init?.body ? JSON.parse(String(init.body)) : undefined) ?? json([]);
  });
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => { queryClient.clear(); vi.unstubAllGlobals(); fetchMock.mockReset(); });

function serversTab() {
  const reload = vi.fn(async () => {});
  const onError = vi.fn();
  const onNotice = vi.fn();
  const root = inRoot(() => createServersTab({ reload, onError, onNotice }));
  return { ...root, reload, onError, onNotice };
}

test("servers tab: a working test is a notice, a failing test is an error; both reload", async () => {
  const t = serversTab();
  handler = (m, p) => (m === "POST" && p.endsWith("/test") ? json({ ok: true, tools_count: 3, latency_ms: 12 }) : undefined);
  await t.state.test(server);
  expect(t.onError).toHaveBeenCalledWith(null);
  expect(t.onNotice).toHaveBeenCalledWith(locale.ui("{name}: connection works, {count} tools, {ms} ms.", { name: "GitHub", count: 3, ms: 12 }));
  handler = (m, p) => (m === "POST" && p.endsWith("/test") ? json({ ok: false, tools_count: 0, latency_ms: 0, error: "refused" }) : undefined);
  await t.state.test(server);
  expect(t.onError).toHaveBeenLastCalledWith("GitHub: refused");
  expect(t.reload).toHaveBeenCalledTimes(2);
  t.dispose();
});

test("servers tab: a failed toggle or delete reports the error and closes the dialog", async () => {
  const t = serversTab();
  handler = (m) => (m === "PATCH" || m === "DELETE" ? fail("MCP_DOWN", "boom") : undefined);
  t.state.toggling = server;
  await t.state.confirmToggle();
  expect(t.state.toggling).toBeNull();
  expect(t.onError).toHaveBeenLastCalledWith(`${locale.feedback("MCP_DOWN")}: boom`);
  t.state.deleting = server;
  await t.state.confirmDelete();
  expect(t.state.deleting).toBeNull();
  expect(t.state.busy).toBe(false);
  expect(t.reload).not.toHaveBeenCalled();
  t.dispose();
});

test("tools runner: invalid JSON arguments show the JSON message and send nothing", async () => {
  handler = (m, p) => (m === "GET" && p.endsWith("/tools") ? json({ tools: [{ name: "search" }] }) : undefined);
  const { state: r, dispose } = inRoot(() => createToolsRunner(server));
  await vi.waitFor(() => expect(r.sel).toBe("search"));
  r.args = "{nope";
  await r.run();
  expect(r.err).toBe(locale.ui("Arguments must be valid JSON."));
  expect(r.out).toBeNull();
  expect(requests("POST")).toEqual([]);
  dispose();
});

const entry = { id: "cat-1", name: "Files", transport: "stdio", remote_url: "", command: "npx", args: ["-y", "files"],
  auth_type: "none", credential_fields: [] } as unknown as CatalogEntry;

test("add server: a stdio entry sends the command and args, not the URL", async () => {
  const onDone = vi.fn();
  const { state: f, dispose } = inRoot(() => createAddServerForm(entry, onDone));
  f.url = "https://ignored";
  await f.submit();
  expect(requests("POST")).toEqual([{ path: "/api/v1/mcp-servers", body: {
    catalog_entry_id: "cat-1", name: "Files", transport: "stdio", endpoint_url: "", command: "npx", args: ["-y", "files"],
    auth_type: "none", credential_mode: "per_user" } }]);
  expect(onDone).toHaveBeenCalledWith(locale.ui("Server {name} added to the workspace.", { name: "Files" }));
  dispose();
});

test("add server: shared mode sends only the filled shared credentials; a failure keeps the form", async () => {
  const onDone = vi.fn();
  const { state: f, dispose } = inRoot(() => createAddServerForm(null, onDone));
  f.name = "Remote";
  f.url = "https://mcp.test";
  f.command = "ignored";
  f.mode = "shared";
  f.shared.Authorization = "Bearer t";
  f.shared.Empty = "";
  handler = (m) => (m === "POST" ? fail("CONFLICT", "exists", 409) : undefined);
  await f.submit();
  expect(requests("POST")[0].body).toEqual({ name: "Remote", transport: "http", endpoint_url: "https://mcp.test", command: "", args: [],
    auth_type: "none", credential_mode: "shared", shared_credentials: { Authorization: "Bearer t" } });
  expect(f.err).toBe(`${locale.feedback("CONFLICT")}: exists`);
  expect(f.busy).toBe(false);
  expect(onDone).not.toHaveBeenCalled();
  dispose();
});

test("onAdded: notice set, error cleared, servers reloaded, Servers tab opened", async () => {
  handler = (m, p) => (m === "GET" && p === "/api/v1/mcp-catalog" ? fail("MCP_DOWN", "boom") : undefined);
  const { state: g, dispose } = inRoot(createMcpGateway);
  await vi.waitFor(() => expect(g.error).toBe(`${locale.feedback("MCP_DOWN")}: boom`));
  const before = requests("GET").filter((r) => r.path === "/api/v1/mcp-servers").length;
  g.onAdded("Added.");
  expect(g.notice).toBe("Added.");
  expect(g.error).toBeNull();
  expect(g.tab).toBe("servers");
  await vi.waitFor(() => expect(requests("GET").filter((r) => r.path === "/api/v1/mcp-servers").length).toBe(before + 1));
  dispose();
});
