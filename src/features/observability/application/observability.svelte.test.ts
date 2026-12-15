import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { locale } from "../../../shared/i18n/locale.svelte";
import { inRoot } from "../../../test/inRoot.svelte";
import { createObservability } from "./observability.svelte";

// P:pages/ObservabilityPage.tsx load(): range check, ApiError code, generic fallback.
const fetchMock = vi.fn();
beforeEach(() => { vi.stubGlobal("fetch", fetchMock); });
afterEach(() => { vi.unstubAllGlobals(); fetchMock.mockReset(); });

test("an invalid range shows the message and sends nothing", async () => {
  const { state: o, dispose } = inRoot(createObservability);
  o.from = "";
  await o.load();
  expect(o.error).toBe(locale.ui("Invalid date range."));
  expect(fetchMock).not.toHaveBeenCalled();
  o.from = "2026-12-10T10:00";
  o.to = "2026-12-01T10:00";
  await o.load();
  expect(o.error).toBe(locale.ui("Invalid date range."));
  dispose();
});

test("an ApiError keeps its code; a success clears the error and stores the summary", async () => {
  const { state: o, dispose } = inRoot(createObservability);
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ data: null, error: { code: "UNAVAILABLE", message: "x" } }), { status: 503 }));
  await o.load();
  expect(o.error).toBe("UNAVAILABLE");
  expect(o.loading).toBe(false);
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ data: { request_volume: 3 }, error: null }), { status: 200, headers: { "Content-Type": "application/json" } }));
  await o.load();
  expect(o.error).toBeNull();
  expect(o.summary).toEqual({ request_volume: 3 });
  dispose();
});

test("any other failure is the generic sentence", async () => {
  const { state: o, dispose } = inRoot(createObservability);
  fetchMock.mockRejectedValueOnce(new Error("boom"));
  await o.load();
  expect(o.error).toBe(locale.t("common.error.generic"));
  dispose();
});
