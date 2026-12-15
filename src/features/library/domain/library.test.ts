import { describe, expect, it } from "vitest";
import { COPY, createCustomerId, filterItems, libraryKind } from "./library";

const items = [
  { name: "Code review", description: "Review a diff", tags: ["engineering", "quality"] },
  { name: "Summarize", description: "Short summary", tags: ["writing"] },
];

describe("libraryKind", () => {
  it("reads the kind from the path", () => {
    expect(libraryKind("/skills-repository")).toBe("skills");
    expect(libraryKind("/skills-repository/")).toBe("skills");
    expect(libraryKind("/prompt-repository")).toBe("prompts");
  });
});

describe("filterItems", () => {
  it("finds an item by tag", () => {
    expect(filterItems(items, "writing").map((i) => i.name)).toEqual(["Summarize"]);
  });
  it("finds an item by name, case-insensitively", () => {
    expect(filterItems(items, "CODE").map((i) => i.name)).toEqual(["Code review"]);
  });
  it("keeps everything for an empty needle", () => {
    expect(filterItems(items, "  ")).toEqual(items);
  });
  it("lowercases only the needle's trimmed value like the source", () => {
    expect(filterItems(items, " diff ").map((i) => i.name)).toEqual(["Code review"]);
  });
});

describe("COPY", () => {
  it("keeps the prototype's texts", () => {
    expect(COPY.prompts.title).toBe("Prompt Library");
    expect(COPY.skills.content).toBe("Skill content (SKILL.md)");
    expect(COPY.skills.placeholder).toBe("---\nname: my-skill\ndescription: When to use this skill\n---\n\n# Instructions\n...");
  });
});

describe("createCustomerId", () => {
  it("is null for the platform scope and the customer id otherwise", () => {
    expect(createCustomerId("platform")).toBeNull();
    expect(createCustomerId("cus-1")).toBe("cus-1");
  });
});
