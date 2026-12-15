// API paths read by the home page (P:pages/HomePage.tsx).
export const PROVIDERS_PATH = "/api/v1/providers";
export const MODELS_PATH = "/api/v1/models";
export const BUDGETS_PATH = "/api/v1/budgets";

export function summaryPath(range: { from: string; to: string }): string {
  return `/api/v1/observability/summary?from=${encodeURIComponent(range.from)}&to=${encodeURIComponent(range.to)}`;
}
