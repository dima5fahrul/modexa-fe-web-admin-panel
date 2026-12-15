// Pure rules of the observability page (P:pages/ObservabilityPage.tsx): the default range and its check.
export interface Summary {
  available?: boolean;
  request_volume: number;
  token_usage: { input: number; output: number };
  cost_usd: number;
  latency_ms: { p50: number; p95: number; p99: number };
  throughput_tokens_per_second: number;
}

// A `datetime-local` value (YYYY-MM-DDTHH:mm) in local wall-clock time, like defaultFrom/defaultTo.
function toLocalInput(date: Date): string {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export function defaultRange(now: Date): { from: string; to: string } {
  const from = new Date(now);
  from.setDate(from.getDate() - 7);
  return { from: toLocalInput(from), to: toLocalInput(now) };
}

export function isValidRange(from: string, to: string): boolean {
  if (!from || !to || !Number.isFinite(Date.parse(from)) || !Number.isFinite(Date.parse(to))) return false;
  return new Date(from) < new Date(to);
}
