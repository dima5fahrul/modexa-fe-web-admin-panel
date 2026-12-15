// API read by the observability page (P:pages/ObservabilityPage.tsx).
import { apiGet } from "../../../shared/data/apiClient";
import type { Summary } from "../domain/observability";

export function summaryPath(from: string, to: string): string {
  const fromISO = new Date(from).toISOString();
  const toISO = new Date(to).toISOString();
  return `/api/v1/observability/summary?from=${encodeURIComponent(fromISO)}&to=${encodeURIComponent(toISO)}`;
}

// The summary for a range, loaded on "Load summary" (the prototype's api.get in its handler).
export function fetchSummary(from: string, to: string): Promise<Summary> {
  return apiGet<Summary>(summaryPath(from, to));
}
