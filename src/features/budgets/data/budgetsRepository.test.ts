import { afterEach, describe, expect, it, vi } from "vitest";
import { createBudget, deleteBudget, isUsagePath, usagePath } from "./budgetsRepository";

const fetchMock = vi.fn<typeof fetch>();
vi.stubGlobal("fetch", fetchMock);
afterEach(() => fetchMock.mockReset());
const ok = () => new Response(JSON.stringify({ data: {}, error: null }), { status: 200, headers: { "Content-Type": "application/json" } });

describe("budgets repository", () => {
  it("posts a new budget", async () => {
    fetchMock.mockResolvedValue(ok());
    const body = { scope_type: "user", target_ids: ["u1"], limit_type: "cost", limit_input: "2.5", period: "monthly" };
    await createBudget(body);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("/api/v1/budgets");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual(body);
  });
  it("deletes one budget and names its usage path", async () => {
    fetchMock.mockResolvedValue(ok());
    await deleteBudget("b-1");
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("/api/v1/budgets/b-1");
    expect(init?.method).toBe("DELETE");
    expect(usagePath("b-1")).toBe("/api/v1/budgets/b-1/usage");
    expect(isUsagePath(usagePath("b-1"))).toBe(true);
    expect(isUsagePath("/api/v1/budgets")).toBe(false);
  });
});
