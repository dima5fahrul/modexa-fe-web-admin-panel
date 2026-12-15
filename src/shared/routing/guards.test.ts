import { Navigation } from "sv-router";
import { afterEach, describe, expect, it } from "vitest";
import { session } from "../application/session.svelte";
import { getToken } from "../data/token";
import { requireAdmin } from "./guards";
import "./router";

const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const jwt = (p: Record<string, unknown>) => `${b64({ alg: "none" })}.${b64(p)}.sig`;

afterEach(() => {
  session.signOut();
  history.replaceState(null, "", "/");
});

async function expectLoginRedirect(): Promise<void> {
  let thrown: unknown;
  try { requireAdmin(); } catch (e) { thrown = e; }
  expect(thrown).toBeInstanceOf(Promise);
  expect(await (thrown as Promise<unknown>)).toBeInstanceOf(Navigation);
  expect(location.pathname).toBe("/login");
}

describe("requireAdmin", () => {
  it("redirects to /login without a token", async () => {
    await expectLoginRedirect();
  });

  it("lets the route load with an admin token", () => {
    session.signIn(jwt({ sub: "u1" }), false);
    expect(() => requireAdmin()).not.toThrow();
  });

  it("drops a stored customer token, redirects once, and does not loop", async () => {
    session.signIn(jwt({ sub: "u2", customer_id: "c1" }), true);
    await expectLoginRedirect();
    expect(getToken()).toBeNull();
    expect(session.isAuthenticated).toBe(false);
    history.replaceState(null, "", "/");
    await expectLoginRedirect();
    expect(getToken()).toBeNull();
  });
});
