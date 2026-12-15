import { describe, expect, it } from "vitest";
import { ApiError } from "../../../shared/data/apiClient";
import { errText } from "./errText";

describe("errText", () => {
  it("joins the translated code and the message of an ApiError", () => {
    expect(errText(new ApiError("MCP_X", "boom", 400), (v) => "F:" + v, "fb")).toBe("F:MCP_X: boom");
  });
  it("falls back for any other error", () => {
    expect(errText(new Error("x"), (v) => v, "fb")).toBe("fb");
    expect(errText(new SyntaxError("x"), (v) => v, "fb")).toBe("fb");
  });
});
