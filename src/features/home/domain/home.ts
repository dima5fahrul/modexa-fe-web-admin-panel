// Pure rules of the home page (P:pages/HomePage.tsx): periods, inventory counts and error wording.
export type Period = "24h" | "7d" | "30d";

export interface Summary {
  available?: boolean;
  request_volume: number;
  error_count: number;
  error_rate_percent: number;
  token_usage: { input: number; output: number };
  cost_usd: number;
  latency_ms: { p50: number; p95: number; p99: number };
  throughput_tokens_per_second: number;
}

export interface StatusRecord {
  status: string;
}

export interface InventoryMetric {
  total: number;
  active: number;
}

export type InventoryKey = "providers" | "models" | "budgets";
export type Inventory = Record<InventoryKey, InventoryMetric | null>;

export const PERIODS: { key: Period; days: number; translation: "home.period.24h" | "home.period.7d" | "home.period.30d" }[] = [
  { key: "24h", days: 1, translation: "home.period.24h" },
  { key: "7d", days: 7, translation: "home.period.7d" },
  { key: "30d", days: 30, translation: "home.period.30d" },
];

// The gateway answers `null` for an empty list (Go nil slice).
export function countStatuses(records: StatusRecord[] | null, activeStatus = "active"): InventoryMetric {
  const list = records ?? [];
  return { total: list.length, active: list.filter((record) => record.status === activeStatus).length };
}

export function countBudgets(records: unknown[] | null): InventoryMetric {
  const total = records?.length ?? 0;
  return { total, active: total };
}

export function rangeFor(period: Period, now: Date): { from: string; to: string } {
  const to = new Date(now);
  const from = new Date(to);
  const days = PERIODS.find((item) => item.key === period)?.days ?? 7;
  if (period === "24h") from.setHours(from.getHours() - 24);
  else from.setDate(from.getDate() - days);
  return { from: from.toISOString(), to: to.toISOString() };
}

// Counterpart of the prototype's errorMessage(): an API error gives its code (worded later by feedback()).
export function homeError(err: unknown): string {
  const code = err instanceof Error ? (err as { code?: unknown }).code : undefined;
  if (typeof code === "string") return code;
  if (err instanceof TypeError) return "Could not connect. Try again.";
  if (err instanceof SyntaxError) return "The service is unavailable. Try again later.";
  return "Could not load data. Try again.";
}

export function formatNumber(value: number, locale: string, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits }).format(Number.isFinite(value) ? value : 0);
}
