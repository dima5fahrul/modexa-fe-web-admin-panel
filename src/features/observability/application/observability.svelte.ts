// State of the observability page. Like the prototype nothing loads on open: the summary is fetched
// on "Load summary" (the prototype's api.get in its handler), so this uses apiGet, not createApiResource.
import { ApiError, apiGet } from "../../../shared/data/apiClient";
import { locale } from "../../../shared/i18n/locale.svelte";
import { defaultRange, isValidRange, type Summary } from "../domain/observability";
import { summaryPath } from "../data/observabilityRepository";

export function createObservability() {
  const initial = defaultRange(new Date());
  let from = $state(initial.from);
  let to = $state(initial.to);
  let summary = $state<Summary | null>(null);
  let error = $state<string | null>(null);
  let loading = $state(false);

  return {
    get from() { return from; },
    set from(value: string) { from = value; },
    get to() { return to; },
    set to(value: string) { to = value; },
    get summary() { return summary; },
    get error() { return error; },
    get loading() { return loading; },
    async load() {
      error = null;
      if (!isValidRange(from, to)) {
        error = locale.ui("Invalid date range.");
        return;
      }
      loading = true;
      try {
        summary = await apiGet<Summary>(summaryPath(from, to));
      } catch (err) {
        error = err instanceof ApiError ? err.code : locale.t("common.error.generic");
      } finally {
        loading = false;
      }
    },
  };
}
