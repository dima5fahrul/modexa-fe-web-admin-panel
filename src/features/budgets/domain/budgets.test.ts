import { describe, expect, it } from "vitest";
import { UI_SCOPES, apiScope, checkLimit, formatLimit, shortID } from "./budgets";

describe("checkLimit", () => {
  it("mirrors the server's limit parser", () => {
    expect(checkLimit("cost", "")).toBe("Enter a value.");
    expect(checkLimit("cost", "-1")).toBe("Value must not be negative.");
    expect(checkLimit("cost", "2,5")).toBeNull();
    expect(checkLimit("token", "1.5M")).toBeNull();
    expect(checkLimit("cost", "abc")).toBe("Enter a valid number, for example 2.5");
    expect(checkLimit("cost", "0")).toBe("Value must be greater than 0.");
    expect(checkLimit("cost", "0.00001")).toBe("Value must be greater than 0.");
    expect(checkLimit("cost", "2000000000000")).toBe("Value is too large.");
  });
});

describe("scopes and ids", () => {
  it("maps the customer scope to the API's user scope", () => {
    expect(UI_SCOPES).toEqual(["provider", "model", "customer"]);
    expect(apiScope("customer")).toBe("user");
    expect(apiScope("model")).toBe("model");
  });
  it("shortens an id to 8 characters", () => {
    expect(shortID("0123456789")).toBe("01234567");
  });
});

describe("formatLimit", () => {
  const ui = (value: string) => `${value}M tokens`;
  it("shows USD or millions of tokens", () => {
    expect(formatLimit("cost", 1234.56789, "en-US", ui)).toBe("1,234.5679 USD");
    expect(formatLimit("token", 2_500_000, "en-US", ui)).toBe("2.5M tokens");
  });
});
