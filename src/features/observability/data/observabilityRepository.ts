// API path read by the observability page (P:pages/ObservabilityPage.tsx).
export function summaryPath(from: string, to: string): string {
  const fromISO = new Date(from).toISOString();
  const toISO = new Date(to).toISOString();
  return `/api/v1/observability/summary?from=${encodeURIComponent(fromISO)}&to=${encodeURIComponent(toISO)}`;
}
