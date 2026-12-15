import { describe, expect, it } from "vitest";
import { filterModels, normalizeDecimalInput, parseContextWindow, parsePrice, sortByName, type CatalogModel } from "./modelCatalog";

const model = (over: Partial<CatalogModel>): CatalogModel => ({
  display_name: "M", external_model_id: "m", provider_id: "p", context_window: null,
  input_price_per_1m_tokens: null, output_price_per_1m_tokens: null, ...over,
});
const name = () => "Provider";

describe("model catalog rules", () => {
  it("normalizes decimal input", () => expect(normalizeDecimalInput("1,5.3a")).toBe("1.53"));
  it("parses prices", () => {
    expect(parsePrice("")).toEqual({ ok: true, value: null });
    expect(parsePrice("-1")).toEqual({ ok: false, error: "negative" });
    expect(parsePrice("1.23456")).toEqual({ ok: false, error: "decimals" });
    expect(parsePrice("0,15")).toEqual({ ok: true, value: 0.15 });
  });
  it("parses context windows", () => {
    expect(parseContextWindow("200.000")).toEqual({ ok: true, value: 200000 });
    expect(parseContextWindow("0")).toEqual({ ok: false, error: "zero" });
  });
  it("searches context window and prices", () => {
    const ctx = model({ display_name: "Ctx", context_window: 200000 });
    const cheap = model({ display_name: "Cheap", input_price_per_1m_tokens: 0.15 });
    const mid = model({ display_name: "Mid", output_price_per_1m_tokens: 3.5 });
    const all = [ctx, cheap, mid];
    expect(filterModels(all, "200", name)).toEqual([ctx]);
    expect(filterModels(all, "0.15", name)).toEqual([cheap]);
    expect(filterModels(all, "$3", name)).toEqual([mid]);
  });
  it("sorts names numerically", () => {
    const sorted = sortByName([model({ display_name: "Model 10" }), model({ display_name: "Model 2" })], "asc");
    expect(sorted.map((m) => m.display_name)).toEqual(["Model 2", "Model 10"]);
  });
});
