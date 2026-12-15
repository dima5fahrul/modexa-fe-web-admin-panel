import { describe, expect, it } from "vitest";
import { parseBalanceAmount } from "./users";

describe("parseBalanceAmount", () => {
  it("rejects zero and non-numbers", () => {
    expect(parseBalanceAmount("0")).toBeNull();
    expect(parseBalanceAmount("abc")).toBeNull();
  });
  it("keeps signed decimals", () => {
    expect(parseBalanceAmount("-5")).toBe(-5);
    expect(parseBalanceAmount("12.5")).toBe(12.5);
  });
});
