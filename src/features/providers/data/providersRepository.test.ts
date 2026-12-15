import { afterEach, describe, expect, it, vi } from "vitest";
import { testConnection } from "./providersRepository";

const fetchMock = vi.fn<typeof fetch>();
vi.stubGlobal("fetch", fetchMock);
afterEach(() => fetchMock.mockReset());

describe("providers repository", () => {
  it("posts the form to the connection test", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ data: { ok: true }, error: null }), { status: 200, headers: { "Content-Type": "application/json" } }));
    const body = { name: "connection-test", type: "anthropic", base_url: "https://api.example.test/v1", api_key: "sk-1" };
    await testConnection(body);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("/api/v1/providers/test-connection");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual(body);
  });
});
