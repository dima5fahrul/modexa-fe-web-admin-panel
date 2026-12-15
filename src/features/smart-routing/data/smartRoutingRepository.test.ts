import { afterEach, describe, expect, it, vi } from "vitest";
import { addPhrase, deleteItem, makeDefaultClass, reindex, saveClass, saveSettings, saveTier, testPrompt } from "./smartRoutingRepository";

const fetchMock = vi.fn<typeof fetch>();
vi.stubGlobal("fetch", fetchMock);
afterEach(() => fetchMock.mockReset());
const ok = (data: unknown = {}) => new Response(JSON.stringify({ data, error: null }), { status: 200, headers: { "Content-Type": "application/json" } });
const call = (i = 0) => {
  const [url, init] = fetchMock.mock.calls[i];
  return { url: String(url), method: init?.method, body: init?.body ? JSON.parse(String(init.body)) : undefined };
};

describe("smart routing repository", () => {
  it("patches the settings and posts a re-index", async () => {
    fetchMock.mockImplementation(async () => ok({ count: 3 }));
    const settings = { enabled: true, embedding_source: "keyword" as const, embedding_provider_id: null, embedding_model: "", fallback_tier_id: "t1", min_confidence: 0, session_aware: false, session_aware_window_hours: 24 };
    await saveSettings(settings);
    expect(call(0)).toEqual({ url: "/api/v1/smart-routing/settings", method: "PATCH", body: settings });
    expect(await reindex()).toEqual({ count: 3 });
    expect(call(1)).toMatchObject({ url: "/api/v1/smart-routing/reindex", method: "POST" });
  });
  it("creates or updates tiers and classes", async () => {
    fetchMock.mockImplementation(async () => ok());
    await saveTier(null, { name: "a", rank: 1, description: "" });
    await saveTier("t1", { name: "a", rank: 2, description: "" });
    await saveClass(null, { name: "c", description: "", is_default: false, entries: [] });
    await saveClass("c1", { name: "c", description: "", is_default: true, entries: [{ tier_id: "t1", model_id: "m1" }] });
    await makeDefaultClass("c1");
    expect([0, 1, 2, 3, 4].map((i) => `${call(i).method} ${call(i).url}`)).toEqual([
      "POST /api/v1/smart-routing/tiers",
      "PATCH /api/v1/smart-routing/tiers/t1",
      "POST /api/v1/smart-routing/classes",
      "PATCH /api/v1/smart-routing/classes/c1",
      "POST /api/v1/smart-routing/classes/c1/default",
    ]);
    expect(call(3).body.entries).toEqual([{ tier_id: "t1", model_id: "m1" }]);
  });
  it("deletes by kind, adds a phrase and tests a prompt", async () => {
    fetchMock.mockImplementation(async () => ok({ warning: "" }));
    await deleteItem("tier", "t1");
    await deleteItem("class", "c1");
    await deleteItem("phrase", "p1");
    await addPhrase({ tier_id: "t1", phrase_text: "hi" });
    await testPrompt("hello");
    expect([0, 1, 2].map((i) => `${call(i).method} ${call(i).url}`)).toEqual([
      "DELETE /api/v1/smart-routing/tiers/t1",
      "DELETE /api/v1/smart-routing/classes/c1",
      "DELETE /api/v1/smart-routing/phrases/p1",
    ]);
    expect(call(3)).toEqual({ url: "/api/v1/smart-routing/phrases", method: "POST", body: { tier_id: "t1", phrase_text: "hi" } });
    expect(call(4)).toEqual({ url: "/api/v1/smart-routing/test", method: "POST", body: { text: "hello" } });
  });
});
