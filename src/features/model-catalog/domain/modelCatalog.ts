// Pure helpers for the Model Catalog page (parsing, search, sort), kept free of React so they can be unit-tested.

export interface CatalogModel {
  display_name: string;
  external_model_id: string;
  provider_id: string;
  context_window: number | null;
  input_price_per_1m_tokens: number | null;
  output_price_per_1m_tokens: number | null;
}

// A typed comma becomes a dot, anything but digits, one dot and a leading minus is dropped.
export function normalizeDecimalInput(raw: string): string {
  let s = raw.replace(/,/g, ".").replace(/[^0-9.\-]/g, "");
  const neg = s.startsWith("-");
  s = s.replace(/-/g, "");
  const dot = s.indexOf(".");
  if (dot >= 0) s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, "");
  return (neg ? "-" : "") + s;
}

export type NumberError = "invalid" | "negative" | "decimals" | "whole" | "zero";
export type Parsed = { ok: true; value: number | null } | { ok: false; error: NumberError };

// Empty means "clear" (null). Price: >= 0, at most 4 decimals (NUMERIC(12,4)).
export function parsePrice(raw: string): Parsed {
  const s = raw.trim().replace(",", ".");
  if (s === "") return { ok: true, value: null };
  if (/^-/.test(s)) return /^-\d*\.?\d*$/.test(s) && /\d/.test(s) ? { ok: false, error: "negative" } : { ok: false, error: "invalid" };
  if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) return { ok: false, error: "invalid" };
  if ((s.split(".")[1] ?? "").length > 4) return { ok: false, error: "decimals" };
  const n = Number(s);
  if (!Number.isFinite(n) || n >= 1e8) return { ok: false, error: "invalid" };
  return { ok: true, value: n };
}

// Empty means "clear" (null). Context window: whole number > 0.
export function parseContextWindow(raw: string): Parsed {
  const s = raw.trim().replace(/[\s.,]/g, "");
  if (raw.trim() === "") return { ok: true, value: null };
  if (/^-/.test(raw.trim())) return { ok: false, error: "negative" };
  if (!/^\d+$/.test(s)) return { ok: false, error: "whole" };
  const n = Number(s);
  if (!Number.isSafeInteger(n) || n > 2_000_000_000) return { ok: false, error: "whole" };
  if (n === 0) return { ok: false, error: "zero" };
  return { ok: true, value: n };
}

const plain = (n: number) => String(Number(n.toFixed(4)));

// One search box. Text (>= 1 char) matches name, external id and provider name (substring, case-insensitive).
// A numeric query additionally matches: context window that starts with those digits (200000 and 200 match 200000),
// and input/output price whose plain decimal form starts with the query (0.15 matches 0.15 and 0.1500; 3 matches 3 and 3.5).
export function filterModels<T extends CatalogModel>(models: T[], query: string, providerName: (id: string) => string): T[] {
  const q = query.trim().toLowerCase().replace(/^\$/, "").replace(",", ".");
  if (!q) return models;
  const numeric = /^\d*\.?\d+$|^\d+\.$/.test(q);
  return models.filter((m) => {
    if (m.display_name.toLowerCase().includes(q) || m.external_model_id.toLowerCase().includes(q) || providerName(m.provider_id).toLowerCase().includes(q)) return true;
    if (!numeric) return false;
    if (m.context_window != null && /^\d+$/.test(q) && String(m.context_window).startsWith(q)) return true;
    return [m.input_price_per_1m_tokens, m.output_price_per_1m_tokens].some((p) => p != null && plain(p).startsWith(q.startsWith(".") ? "0" + q : q));
  });
}

export function sortByName<T extends CatalogModel>(models: T[], dir: "asc" | "desc"): T[] {
  const sign = dir === "asc" ? 1 : -1;
  return [...models].sort((a, b) =>
    sign * a.display_name.localeCompare(b.display_name, undefined, { sensitivity: "base", numeric: true })
    || sign * a.external_model_id.localeCompare(b.external_model_id));
}
