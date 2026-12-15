import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { queryClient } from "../../../shared/application/queryClient";
import { locale } from "../../../shared/i18n/locale.svelte";
import { inRoot } from "../../../test/inRoot.svelte";
import { createSimpleCrud } from "./simpleCrud.svelte";

// P:lib/SimpleCrudPage.tsx: load() and create clear the error when they start and set it on failure.
const fetchMock = vi.fn();
const json = (data: unknown, status = 200, error: unknown = null) =>
  new Response(JSON.stringify({ data, error }), { status, headers: { "Content-Type": "application/json" } });
let listFails = true;

beforeEach(() => {
  listFails = true;
  fetchMock.mockImplementation(async () => (listFails ? json(null, 500, { code: "INTERNAL", message: "x" }) : json([{ id: "a" }])));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => { queryClient.clear(); vi.unstubAllGlobals(); fetchMock.mockReset(); });

test("the initial load error shows, a successful reload clears it", async () => {
  const { state: crud, dispose } = inRoot(() => createSimpleCrud<{ id: string }>(() => "/api/v1/things", async () => {}));
  await vi.waitFor(() => expect(crud.error).toBe("INTERNAL"));
  listFails = false;
  await crud.reload();
  expect(crud.error).toBeNull();
  expect(crud.rows).toEqual([{ id: "a" }]);
  dispose();
});

test("a failed create sets the error and keeps the values; a later create clears it", async () => {
  listFails = false;
  const create = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({});
  const { state: crud, dispose } = inRoot(() => createSimpleCrud<{ id: string }>(() => "/api/v1/things", create));
  await vi.waitFor(() => expect(crud.loading).toBe(false));
  crud.setValue("name", "x");
  await crud.submit();
  expect(crud.error).toBe(locale.ui("Could not save changes. Try again."));
  expect(crud.value("name")).toBe("x");
  expect(crud.creating).toBe(false);
  await crud.submit();
  expect(create).toHaveBeenLastCalledWith({ name: "x" });
  expect(crud.error).toBeNull();
  expect(crud.value("name")).toBe("");
  dispose();
});
