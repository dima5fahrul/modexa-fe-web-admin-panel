import { afterEach, describe, expect, it, vi } from "vitest";
import { syncModels, updateModel } from "./modelCatalogRepository";

const fetchMock = vi.fn<typeof fetch>();
vi.stubGlobal("fetch", fetchMock);
afterEach(() => fetchMock.mockReset());
const ok = () => new Response(JSON.stringify({ data: { providers: [] }, error: null }), { status: 200, headers: { "Content-Type": "application/json" } });

describe("model catalog repository", () => {
  it("posts the sync", async () => {
    fetchMock.mockResolvedValue(ok());
    await syncModels();
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("/api/v1/models/sync");
    expect(init?.method).toBe("POST");
  });
  it("patches one model", async () => {
    fetchMock.mockResolvedValue(ok());
    await updateModel("m-1", { status: "disabled" });
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("/api/v1/models/m-1");
    expect(init?.method).toBe("PATCH");
    expect(JSON.parse(String(init?.body))).toEqual({ status: "disabled" });
  });
});
