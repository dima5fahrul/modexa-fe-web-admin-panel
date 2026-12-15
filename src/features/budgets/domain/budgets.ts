// Pure rules of the budgets page (P:pages/BudgetsPage.tsx).

export interface Budget {
  id: string;
  scope_type: string;
  scope_id: string;
  target_ids: string[];
  limit_type: string;
  limit_value: number; // USD, or raw tokens for token limits
  period: string;
  action_on_limit: string;
  created_at: string;
}

export interface BudgetUsage {
  budget_id: string;
  usage_current: number;
  period_resets_at: string | null; // null: permanent, never resets
}

export interface ScopeOption { id: string; name: string; email?: string; provider_id?: string }
export interface ScopeOptions { providers: ScopeOption[]; models: ScopeOption[]; users: ScopeOption[] }

// The dashboard scope "customer" is a registered user, stored as scope_type
// "user". Older rows may still be scope_type "customer" (tenant).
export const UI_SCOPES = ["provider", "model", "customer"] as const;
export const apiScope = (s: string): string => (s === "customer" ? "user" : s);

export const PERIODS = ["5h", "daily", "weekly", "monthly", "permanent"] as const;

// Mirrors budgetrule.ParseLimit on the server (which stays the authority).
// Returns an error message key, or null when the text is acceptable.
export type LimitErr = "Enter a value." | "Value must not be negative." | "Enter a valid number, for example 2.5" | "Value must be greater than 0." | "Value is too large.";
export function checkLimit(limitType: string, input: string): LimitErr | null {
  let s = input.trim();
  if (!s) return "Enter a value.";
  if (s.startsWith("-")) return "Value must not be negative.";
  s = s.replace(/,/g, ".");
  if (limitType === "token") s = s.replace(/[mM]$/, "").trim();
  if (!/^(\d+(\.\d+)?|\.\d+)$/.test(s)) return "Enter a valid number, for example 2.5";
  const v = Number(s);
  if (!(v > 0) || (limitType === "token" ? Math.round(v * 1e6) <= 0 : Math.round(v * 1e4) <= 0)) return "Value must be greater than 0.";
  if (v > (limitType === "token" ? 1e9 : 1e12)) return "Value is too large.";
  return null;
}

export const shortID = (id: string): string => id.slice(0, 8);

// Token limits are stored as raw tokens and shown in millions; `millions` words the token amount.
export function formatLimit(type: string, v: number, intlLocale: string, millions: (value: string) => string): string {
  if (type === "cost") return `${v.toLocaleString(intlLocale, { maximumFractionDigits: 4 })} USD`;
  return millions((v / 1e6).toLocaleString(intlLocale, { maximumFractionDigits: 6 }));
}

// Names can repeat in the users table, so a customer always shows the first
// 8 characters of its id; the full id is what is stored.
export function targetNames(opts: ScopeOptions): Map<string, string> {
  const m = new Map<string, string>();
  for (const p of opts.providers) m.set(p.id, p.name);
  for (const mo of opts.models) m.set(mo.id, mo.name);
  for (const u of opts.users) m.set(u.id, `${u.name} #${shortID(u.id)}`);
  return m;
}

export function budgetTargets(b: Budget, names: Map<string, string>): string {
  const ids = b.target_ids?.length ? b.target_ids : [b.scope_id];
  return ids.map((id) => names.get(id) ?? shortID(id)).join(", ");
}
