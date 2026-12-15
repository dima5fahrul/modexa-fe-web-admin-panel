import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { queryClient } from "../../../shared/application/queryClient";
import { inRoot } from "../../../test/inRoot.svelte";
import { createHome } from "./home.svelte";

// P:pages/HomePage.tsx: a period change reads the summary and the three inventories again, and the
// inventory keeps its previous counts until every request has settled.
const fetchMock = vi.fn();
const ok = (data: unknown) => new Response(JSON.stringify({ data, error: null }), { status: 200, headers: { "Content-Type": "application/json" } });
const summary = { request_volume: 1, error_count: 0, error_rate_percent: 0, token_usage: { input: 1, output: 1 }, cost_usd: 0,
  latency_ms: { p50: 1, p95: 1, p99: 1 }, throughput_tokens_per_second: 1 };
let providers = [{ status: "active" }];
const calls = (path: string) => fetchMock.mock.calls.filter(([p]) => String(p).split("?")[0] === path).length;

beforeEach(() => {
  providers = [{ status: "active" }];
  fetchMock.mockImplementation(async (path: string) => {
    const key = String(path).split("?")[0];
    if (key === "/api/v1/observability/summary") return ok(summary);
    if (key === "/api/v1/providers") return ok(providers);
    return ok([]);
  });
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  queryClient.clear();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

test("changing the period reloads the inventories and keeps the previous counts meanwhile", async () => {
  const { state: home, dispose } = inRoot(createHome);
  expect(home.inventory.providers).toBeNull(); // skeletons before the first snapshot
  await vi.waitFor(() => expect(home.loading).toBe(false));
  expect(home.inventory.providers).toEqual({ total: 1, active: 1 });
  expect(home.updatedAt).toBeInstanceOf(Date);

  providers = [{ status: "active" }, { status: "disabled" }];
  home.changePeriod("24h");
  expect(home.loading).toBe(true);
  expect(home.summary).toBeNull();
  expect(home.updatedAt).toBeNull();
  expect(home.inventory.providers).toEqual({ total: 1, active: 1 });
  await vi.waitFor(() => expect(home.loading).toBe(false));
  expect(home.inventory.providers).toEqual({ total: 2, active: 1 });
  expect(calls("/api/v1/providers")).toBe(2);
  expect(calls("/api/v1/models")).toBe(2);
  expect(calls("/api/v1/budgets")).toBe(2);
  expect(calls("/api/v1/observability/summary")).toBe(2);
  dispose();
});

test("the same period again does nothing", async () => {
  const { state: home, dispose } = inRoot(createHome);
  await vi.waitFor(() => expect(home.loading).toBe(false));
  home.changePeriod("7d");
  expect(home.loading).toBe(false);
  expect(calls("/api/v1/providers")).toBe(1);
  dispose();
});
