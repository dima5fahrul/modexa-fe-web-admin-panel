import { afterEach, describe, expect, it, vi } from "vitest";
import { saveSettings, SETTINGS_PATH } from "./settingsRepository";

const fetchMock = vi.fn<typeof fetch>();
vi.stubGlobal("fetch", fetchMock);
afterEach(() => fetchMock.mockReset());
const ok = (data: unknown) => new Response(JSON.stringify({ data, error: null }), { status: 200, headers: { "Content-Type": "application/json" } });

describe("settings repository", () => {
  it("reads and patches /api/v1/settings with the form fields only", async () => {
    const form = { id: "ws-1", customer_id: null, workspace_name: "Modexa", timezone: "Asia/Jakarta", date_format: "DD/MM/YYYY", theme_preference: "dark" as const };
    fetchMock.mockImplementation(async () => ok(form));
    expect(SETTINGS_PATH).toBe("/api/v1/settings");
    expect(await saveSettings(form)).toEqual(form);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("/api/v1/settings");
    expect(init?.method).toBe("PATCH");
    expect(JSON.parse(String(init?.body))).toEqual({ workspace_name: "Modexa", timezone: "Asia/Jakarta", date_format: "DD/MM/YYYY", theme_preference: "dark" });
  });
});
