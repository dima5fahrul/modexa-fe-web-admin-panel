import { afterEach, describe, expect, it, vi } from "vitest";
import { adjustOrgBalance, setOrgStatus } from "./organizationsRepository";

const fetchMock = vi.fn<typeof fetch>();
vi.stubGlobal("fetch", fetchMock);
afterEach(() => fetchMock.mockReset());
const ok = () => new Response(JSON.stringify({ data: {}, error: null }), { status: 200, headers: { "Content-Type": "application/json" } });
const sent = () => {
  const [url, init] = fetchMock.mock.calls[0];
  return { url: String(url), method: init?.method, body: JSON.parse(String(init?.body)) };
};

describe("organizations repository", () => {
  it("posts a top-up with trimmed reference and note", async () => {
    fetchMock.mockResolvedValue(ok());
    await adjustOrgBalance("org-1", 50, " INV-1 ", "  ");
    expect(sent()).toEqual({ url: "/api/v1/organizations/org-1/balance", method: "POST", body: { amount_usd: 50, reference: "INV-1", note: "" } });
  });
  it("patches the status", async () => {
    fetchMock.mockResolvedValue(ok());
    await setOrgStatus("org-1", "suspended");
    expect(sent()).toEqual({ url: "/api/v1/organizations/org-1", method: "PATCH", body: { status: "suspended" } });
  });
});
