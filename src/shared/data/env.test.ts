import { afterEach, expect, it, vi } from "vitest";
import { userPortalUrl } from "./env";

afterEach(() => {
  vi.unstubAllEnvs();
});

it("strips trailing slashes from VITE_USER_PORTAL_URL", () => {
  vi.stubEnv("VITE_USER_PORTAL_URL", "https://p.test/app//");
  expect(userPortalUrl()).toBe("https://p.test/app");
});

it("is empty without VITE_USER_PORTAL_URL", () => {
  vi.stubEnv("VITE_USER_PORTAL_URL", undefined);
  expect(userPortalUrl()).toBe("");
});
