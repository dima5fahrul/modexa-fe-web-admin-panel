// P's errText(): "<translated code>: <message>" for a gateway error, the fallback sentence otherwise.
// In application/ rather than domain/ because it needs ApiError from shared/data (domain-is-pure).
import { ApiError } from "../../../shared/data/apiClient";

export function errText(err: unknown, feedback: (v: string) => string, fallback: string): string {
  if (err instanceof ApiError) return `${feedback(err.code)}: ${err.message}`;
  return fallback;
}
