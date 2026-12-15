import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { queryClient } from "../../../shared/application/queryClient";
import { inRoot } from "../../../test/inRoot.svelte";
import { createModelCatalog } from "./modelCatalog.svelte";

// Flows of P:pages/ModelCatalogPage.tsx: sync then load(), a failed toggle, an empty edit.
const fetchMock = vi.fn();
const json = (data: unknown, status = 200, error: unknown = null) =>
  new Response(JSON.stringify({ data, error }), { status, headers: { "Content-Type": "application/json" } });
const model = { id: "m1", name: "Alpha", provider_id: "p1", status: "active" };
let failPatch = false;
const calls = (method: string, path: string) =>
  fetchMock.mock.calls.filter(([p, init]) => String(p).split("?")[0] === path && (init?.method ?? "GET") === method).length;

beforeEach(() => {
  failPatch = false;
  fetchMock.mockImplementation(async (path: string, init?: RequestInit) => {
    const key = String(path).split("?")[0];
    const method = init?.method ?? "GET";
    if (method === "POST" && key === "/api/v1/models/sync") return json({ added: 1 });
    if (method === "PATCH") return failPatch ? json(null, 409, { code: "CONFLICT", message: "no" }) : json({});
    if (key === "/api/v1/providers") return json([{ id: "p1", name: "Prov" }]);
    if (key === "/api/v1/models") return json([model]);
    return json(null, 404, { code: "NOT_FOUND", message: key });
  });
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => { queryClient.clear(); vi.unstubAllGlobals(); fetchMock.mockReset(); });

async function ready() {
  const root = inRoot(createModelCatalog);
  await vi.waitFor(() => expect(root.state.loaded).toBe(true));
  return root;
}

test("sync stores the result and then reloads both lists", async () => {
  const { state: c, dispose } = await ready();
  await c.sync();
  expect(c.syncResult).toEqual({ added: 1 });
  expect(c.syncing).toBe(false);
  expect(c.error).toBeNull();
  expect(calls("POST", "/api/v1/models/sync")).toBe(1);
  expect(calls("GET", "/api/v1/models")).toBe(2);
  expect(calls("GET", "/api/v1/providers")).toBe(2);
  dispose();
});

test("a failed toggle closes the dialog and shows the code", async () => {
  const { state: c, dispose } = await ready();
  failPatch = true;
  c.askToggle(c.models[0]);
  expect(c.toggling?.id).toBe("m1");
  await c.confirmToggle();
  expect(c.toggling).toBeNull();
  expect(c.togglingBusy).toBe(false);
  expect(c.error).toBe("CONFLICT");
  dispose();
});

test("an edit without changes closes the form without a request", async () => {
  const { state: c, dispose } = await ready();
  c.openEdit(c.models[0]);
  expect(await c.saveEdit({})).toBeNull();
  expect(c.editing).toBeNull();
  expect(calls("PATCH", "/api/v1/models/m1")).toBe(0);
  dispose();
});

test("a failed edit keeps the form open and returns the code", async () => {
  const { state: c, dispose } = await ready();
  failPatch = true;
  c.openEdit(c.models[0]);
  expect(await c.saveEdit({ name: "B" })).toBe("CONFLICT");
  expect(c.editing?.id).toBe("m1");
  dispose();
});
