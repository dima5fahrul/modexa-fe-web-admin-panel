import { afterEach, describe, expect, it, vi } from "vitest";
import { adjustBalance, inviteUser } from "./usersRepository";

const fetchMock = vi.fn<typeof fetch>();
vi.stubGlobal("fetch", fetchMock);
afterEach(() => fetchMock.mockReset());
const ok = () => new Response(JSON.stringify({ data: {}, error: null }), { status: 200, headers: { "Content-Type": "application/json" } });
const sent = () => {
  const [url, init] = fetchMock.mock.calls[0];
  return { url: String(url), method: init?.method, body: JSON.parse(String(init?.body)) };
};

describe("users repository", () => {
  it("posts a balance adjustment with its note", async () => {
    fetchMock.mockResolvedValue(ok());
    await adjustBalance("u-1", -5, "  refund  ");
    expect(sent()).toEqual({ url: "/api/v1/users/u-1/balance", method: "POST", body: { amount_usd: -5, note: "refund" } });
  });
  it("leaves an empty note out", async () => {
    fetchMock.mockResolvedValue(ok());
    await adjustBalance("u-1", 25, "   ");
    expect(sent().body).toEqual({ amount_usd: 25 });
  });
  it("posts an invite", async () => {
    fetchMock.mockResolvedValue(ok());
    await inviteUser({ email: "a@b.test", name: "A" });
    expect(sent()).toEqual({ url: "/api/v1/users/invite", method: "POST", body: { email: "a@b.test", name: "A" } });
  });
});
