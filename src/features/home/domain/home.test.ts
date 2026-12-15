import { describe, expect, it } from "vitest";
import { countBudgets, countStatuses, homeError, PERIODS, rangeFor } from "./home";

describe("home domain", () => {
  it("counts a null list (Go nil slice) as empty", () => {
    expect(countStatuses(null)).toEqual({ total: 0, active: 0 });
  });
  it("counts active records", () => {
    expect(countStatuses([{ status: "active" }, { status: "disabled" }])).toEqual({ total: 2, active: 1 });
  });
  it("counts every budget as active", () => {
    expect(countBudgets([1, 2])).toEqual({ total: 2, active: 2 });
    expect(countBudgets(null)).toEqual({ total: 0, active: 0 });
  });
  it("builds the period range", () => {
    const now = new Date("2026-12-10T09:00:00Z");
    expect(rangeFor("24h", now).from).toBe("2026-12-09T09:00:00.000Z");
    expect(rangeFor("7d", now).from).toBe("2026-12-03T09:00:00.000Z");
    expect(rangeFor("30d", now).to).toBe("2026-12-10T09:00:00.000Z");
    expect(PERIODS.map((p) => [p.key, p.days])).toEqual([["24h", 1], ["7d", 7], ["30d", 30]]);
  });
  it("words errors like the prototype", () => {
    expect(homeError(new TypeError())).toBe("Could not connect. Try again.");
    expect(homeError(new SyntaxError())).toBe("The service is unavailable. Try again later.");
    expect(homeError(Object.assign(new Error("x"), { code: "UNAVAILABLE", status: 503 }))).toBe("UNAVAILABLE");
    expect(homeError(new Error("x"))).toBe("Could not load data. Try again.");
  });
});
