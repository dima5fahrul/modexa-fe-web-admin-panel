// State of the home page: the period, its summary and the three inventories.
// A failed request counts as `null` (the prototype's rejected PromiseSettledResult).
import { createApiResource } from "../../../shared/application/resource.svelte";
import { countBudgets, countStatuses, homeError, rangeFor, type Inventory, type Period, type StatusRecord, type Summary } from "../domain/home";
import { ADMIN_MODELS_PATH, BUDGETS_PATH, PROVIDERS_PATH, summaryPath } from "../data/homeRepository";

export function createHome() {
  let period = $state<Period>("7d");
  let range = $state(rangeFor("7d", new Date()));
  let updatedAt = $state<Date | null>(null);

  const summary = createApiResource<Summary>(() => summaryPath(range));
  const providers = createApiResource<StatusRecord[] | null>(() => PROVIDERS_PATH);
  const models = createApiResource<StatusRecord[] | null>(() => ADMIN_MODELS_PATH);
  const budgets = createApiResource<unknown[] | null>(() => BUDGETS_PATH);

  const loading = $derived(summary.loading || providers.loading || models.loading || budgets.loading);
  // Like the prototype, nothing is shown until every request has settled.
  const settledSummary = $derived(loading ? null : summary.data);
  const summaryError = $derived(loading || !summary.failure ? null : homeError(summary.failure));
  const inventory = $derived<Inventory>({
    providers: loading || providers.failure ? null : countStatuses(providers.data),
    models: loading || models.failure ? null : countStatuses(models.data),
    budgets: loading || budgets.failure ? null : countBudgets(budgets.data),
  });

  // The "updated" stamp is when this snapshot's summary arrived.
  $effect(() => {
    updatedAt = settledSummary ? new Date() : null;
  });

  return {
    get period() { return period; },
    get loading() { return loading; },
    get summary() { return settledSummary; },
    get summaryError() { return summaryError; },
    get inventory() { return inventory; },
    get updatedAt() { return updatedAt; },
    changePeriod(next: Period) {
      if (next === period) return;
      period = next;
      range = rangeFor(next, new Date());
    },
    refresh() {
      range = rangeFor(period, new Date());
      void providers.reload();
      void models.reload();
      void budgets.reload();
    },
  };
}
