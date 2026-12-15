import { describe, expect, it } from "vitest";
import { CONNECTION_ERRORS, PROVIDER_TYPES, connectionMessage, editBody } from "./providers";

describe("providers domain", () => {
  it("maps a known connection-test code to its sentence", () => {
    expect(connectionMessage("PROVIDER_API_KEY_INVALID")).toBe(
      "API key was rejected by the provider. Check that it is correct, still active, and belongs to this provider.",
    );
    expect(connectionMessage("PROVIDER_API_KEY_INVALID")).toBe(CONNECTION_ERRORS.PROVIDER_API_KEY_INVALID);
  });
  it("returns null for an unknown code", () => {
    expect(connectionMessage("X")).toBeNull();
    expect(connectionMessage("")).toBeNull();
    expect(connectionMessage("toString")).toBeNull();
  });
  it("lists the provider types in the prototype's order", () => {
    expect(PROVIDER_TYPES).toEqual(["openai", "anthropic", "google", "aws_bedrock", "custom_openai_compatible"]);
  });
});

describe("editBody", () => {
  const p = { id: "1", customer_id: null, name: "A", type: "openai", base_url: "https://a/v1", status: "active", online: true, created_at: "" };
  it("sends only changed fields and never an emptied base URL", () => {
    expect(editBody(p, "A", "https://a/v1")).toEqual({});
    expect(editBody(p, "B", "")).toEqual({ name: "B" });
    expect(editBody({ ...p, base_url: null }, "A", "https://b/v1")).toEqual({ base_url: "https://b/v1" });
  });
});
