import { describe, expect, it } from "vitest";
import { orgsPath, PAGE_SIZE, validateTopup } from "./organizations";

describe("orgsPath", () => {
  it("pages by 20", () => {
    expect(PAGE_SIZE).toBe(20);
    expect(orgsPath(40)).toBe("/api/v1/organizations?limit=20&offset=40");
  });
});

describe("validateTopup", () => {
  it("asks for a non-zero amount first", () => {
    expect(validateTopup("0", "INV-1")).toBe("Enter an amount other than zero.");
    expect(validateTopup("abc", "")).toBe("Enter an amount other than zero.");
  });
  it("asks for the reference", () => {
    expect(validateTopup("10", "  ")).toBe("Enter the transfer or invoice reference.");
  });
  it("accepts a signed amount with a reference", () => {
    expect(validateTopup("10", "INV-1")).toBeNull();
    expect(validateTopup("-2.5", "INV-1")).toBeNull();
  });
});
