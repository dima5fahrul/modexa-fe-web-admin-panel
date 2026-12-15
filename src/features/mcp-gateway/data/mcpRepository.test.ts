import { afterEach, describe, expect, it, vi } from "vitest";
import {
  addServer, callTool, connectServer, createVirtualMcp, deleteServer, reconnectSession, revokeSession, saveMcpSettings, setServerStatus, setToolFilter, testServer,
} from "./mcpRepository";

const fetchMock = vi.fn<typeof fetch>();
vi.stubGlobal("fetch", fetchMock);
afterEach(() => fetchMock.mockReset());
const ok = () => new Response(JSON.stringify({ data: {}, error: null }), { status: 200, headers: { "Content-Type": "application/json" } });

describe("mcp repository", () => {
  it.each([
    ["add", () => addServer({ name: "x" }), "/api/v1/mcp-servers", "POST", { name: "x" }],
    ["test", () => testServer("s1"), "/api/v1/mcp-servers/s1/test", "POST", {}],
    ["status", () => setServerStatus("s1", "disabled"), "/api/v1/mcp-servers/s1/status", "PATCH", { status: "disabled" }],
    ["connect", () => connectServer("s1", { k: "v" }), "/api/v1/mcp-servers/s1/connect", "POST", { credentials: { k: "v" } }],
    ["call", () => callTool("s1", "t", { a: 1 }), "/api/v1/mcp-servers/s1/tools/call", "POST", { name: "t", arguments: { a: 1 } }],
    ["filter", () => setToolFilter("s1", ["a"], []), "/api/v1/mcp-servers/s1/tool-filter", "PATCH", { tools_allow: ["a"], tools_deny: [] }],
    ["virtual", () => createVirtualMcp("v", ["s1"]), "/api/v1/virtual-mcps", "POST", { name: "v", member_server_ids: ["s1"] }],
    ["settings", () => saveMcpSettings({ stdio_enabled: true } as never), "/api/v1/mcp-settings", "PATCH", { stdio_enabled: true }],
  ] as const)("%s", async (_n, run, url, method, body) => {
    fetchMock.mockResolvedValue(ok());
    await run();
    const [u, init] = fetchMock.mock.calls[0];
    expect(String(u)).toBe(url);
    expect(init?.method).toBe(method);
    expect(JSON.parse(String(init?.body))).toEqual(body);
  });
  it("deletes", async () => {
    fetchMock.mockResolvedValue(ok());
    await deleteServer("s1");
    const [u, init] = fetchMock.mock.calls[0];
    expect(String(u)).toBe("/api/v1/mcp-servers/s1");
    expect(init?.method).toBe("DELETE");
  });
  it("reconnects a session", async () => {
    fetchMock.mockResolvedValue(ok());
    await reconnectSession("ses-1");
    const [u, init] = fetchMock.mock.calls[0];
    expect(String(u)).toBe("/api/v1/mcp-sessions/ses-1/reconnect");
    expect(init?.method).toBe("POST");
  });
  it("revokes a session", async () => {
    fetchMock.mockResolvedValue(ok());
    await revokeSession("ses-1");
    const [u, init] = fetchMock.mock.calls[0];
    expect(String(u)).toBe("/api/v1/mcp-sessions/ses-1");
    expect(init?.method).toBe("DELETE");
  });
});
