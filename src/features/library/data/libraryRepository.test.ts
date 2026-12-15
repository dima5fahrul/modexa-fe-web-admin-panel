import { afterEach, describe, expect, it, vi } from "vitest";
import { addVersion, createItem, deleteItem, getVersions, setItemStatus, updateItem } from "./libraryRepository";

const fetchMock = vi.fn<typeof fetch>();
vi.stubGlobal("fetch", fetchMock);
afterEach(() => fetchMock.mockReset());
const ok = (data: unknown = {}) => new Response(JSON.stringify({ data, error: null }), { status: 200, headers: { "Content-Type": "application/json" } });
const sent = () => {
  const [url, init] = fetchMock.mock.calls[0];
  return { url: String(url), method: init?.method ?? "GET", body: init?.body ? JSON.parse(String(init.body)) : undefined };
};
const meta = { name: "A", description: "", tags: ["x"], status: "draft" as const };

describe("library repository", () => {
  it("creates with content and customer_id", async () => {
    fetchMock.mockResolvedValue(ok());
    await createItem("skills", { ...meta, content: "c", customer_id: null });
    expect(sent()).toEqual({ url: "/api/v1/skills", method: "POST", body: { ...meta, content: "c", customer_id: null } });
  });
  it("patches metadata", async () => {
    fetchMock.mockResolvedValue(ok());
    await updateItem("prompts", "p1", meta);
    expect(sent()).toEqual({ url: "/api/v1/prompts/p1", method: "PATCH", body: meta });
  });
  it("posts a new version", async () => {
    fetchMock.mockResolvedValue(ok());
    await addVersion("prompts", "p1", "new");
    expect(sent()).toEqual({ url: "/api/v1/prompts/p1/versions", method: "POST", body: { content: "new" } });
  });
  it("patches the status and deletes", async () => {
    fetchMock.mockResolvedValue(ok());
    await setItemStatus("skills", "s1", "published");
    expect(sent()).toEqual({ url: "/api/v1/skills/s1/status", method: "PATCH", body: { status: "published" } });
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(ok());
    await deleteItem("skills", "s1");
    expect(sent()).toMatchObject({ url: "/api/v1/skills/s1", method: "DELETE" });
  });
  it("reads versions, null as none", async () => {
    fetchMock.mockResolvedValue(ok(null));
    expect(await getVersions("prompts", "p1")).toEqual([]);
    expect(sent()).toMatchObject({ url: "/api/v1/prompts/p1/versions" });
  });
});
