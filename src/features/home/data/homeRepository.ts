// API paths read by the home page (P:pages/HomePage.tsx).
export { ADMIN_MODELS_PATH, BUDGETS_PATH, PROVIDERS_PATH } from "../../../shared/data/apiPaths";

export function summaryPath(range: { from: string; to: string }): string {
  return `/api/v1/observability/summary?from=${encodeURIComponent(range.from)}&to=${encodeURIComponent(range.to)}`;
}
