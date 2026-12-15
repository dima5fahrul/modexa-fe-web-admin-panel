import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { session } from "../../../shared/application/session.svelte";
import { signInAdmin } from "./auth";

const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const jwt = (p: Record<string, unknown>) => `${b64({ alg: "none" })}.${b64(p)}.sig`;

const fetchMock = vi.fn();
function loginReply(token: string): Response {
  return new Response(JSON.stringify({ data: { access_token: token, token_type: "bearer", expires_in: 1 }, error: null }), {
    status: 200, headers: { "Content-Type": "application/json" },
  });
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  session.signOut();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

test("an admin token is stored and signs in", async () => {
  const token = jwt({ sub: "u1" });
  fetchMock.mockResolvedValue(loginReply(token));
  expect(await signInAdmin("a@b.test", "pw", true)).toBe("ok");
  expect(localStorage.getItem("ai_gateway_token")).toBe(token);
  expect(session.isAuthenticated).toBe(true);
});

test("a customer token is dropped and never stored", async () => {
  fetchMock.mockResolvedValue(loginReply(jwt({ sub: "u2", customer_id: "c1" })));
  expect(await signInAdmin("a@b.test", "pw", true)).toBe("not-admin");
  expect(localStorage.getItem("ai_gateway_token")).toBeNull();
  expect(sessionStorage.getItem("ai_gateway_token")).toBeNull();
  expect(session.isAuthenticated).toBe(false);
});
