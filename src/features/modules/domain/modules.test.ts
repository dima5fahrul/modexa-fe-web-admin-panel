import { expect, test } from "vitest";
import { moduleFor } from "./modules";

test("moduleFor finds a module by slug", () => {
  expect(moduleFor("edge-control")?.title).toBe("Edge Control");
  expect(moduleFor("nope")).toBeUndefined();
});
