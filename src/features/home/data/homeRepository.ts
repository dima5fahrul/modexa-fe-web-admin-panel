// API paths read by the home page (P:pages/HomePage.tsx).
export { ADMIN_MODELS_PATH, PROVIDERS_PATH } from "../../../shared/data/apiPaths";
export const BUDGETS_PATH = "/api/v1/budgets";

export function summaryPath(range: { from: string; to: string }): string {
  return `/api/v1/observability/summary?from=${encodeURIComponent(range.from)}&to=${encodeURIComponent(range.to)}`;
}
