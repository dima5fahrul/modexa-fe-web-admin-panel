// An ApiError's code (shown through feedback()), or the given sentence.
import { ApiError } from "../data/apiClient";
import { locale } from "../i18n/locale.svelte";

export const codeOr = (err: unknown, fallback: () => string): string => (err instanceof ApiError ? err.code : fallback());

type HasFailure = { readonly failure: unknown };

// The load error of one resource, or of the first failing one in a list: its code, or the fallback
// sentence ("Could not load data. Try again." by default). null while nothing failed.
export function loadErrorOf(resources: HasFailure | readonly HasFailure[], fallback?: () => string): string | null {
  const list: readonly HasFailure[] = Array.isArray(resources) ? resources : [resources as HasFailure];
  const failure = list.find((r) => r.failure !== null && r.failure !== undefined)?.failure;
  if (failure === undefined) return null;
  return codeOr(failure, fallback ?? (() => locale.ui("Could not load data. Try again.")));
}
