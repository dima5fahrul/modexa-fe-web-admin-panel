// State of the home page (P:pages/HomePage.tsx): the period, its summary and the three inventories.
// A failed request counts as `null` (the prototype's rejected PromiseSettledResult).
import { createApiResource } from "../../../shared/application/resource.svelte";
import { countBudgets, countStatuses, homeError, rangeFor, type Inventory, type Period, type StatusRecord, type Summary } from "../domain/home";
import { ADMIN_MODELS_PATH, BUDGETS_PATH, PROVIDERS_PATH, summaryPath } from "../data/homeRepository";

const EMPTY_INVENTORY: Inventory = { providers: null, models: null, budgets: null };

export function createHome() {
  let period = $state<Period>("7d");
  let range = $state(rangeFor("7d", new Date()));
  // Inventory reloads still in flight (a reload keeps the previous data, so `loading` alone misses it).
  let reloading = $state(0);

  const summary = createApiResource<Summary>(() => summaryPath(range));
  const providers = createApiResource<StatusRecord[] | null>(() => PROVIDERS_PATH);
  const models = createApiResource<StatusRecord[] | null>(() => ADMIN_MODELS_PATH);
  const budgets = createApiResource<unknown[] | null>(() => BUDGETS_PATH);

  const loading = $derived(reloading > 0 || summary.loading || providers.loading || models.loading || budgets.loading);
  // Like the prototype, nothing is shown until every request has settled.
  const settledSummary = $derived(loading ? null : summary.data);
  const summaryError = $derived(loading || !summary.failure ? null : homeError(summary.failure));
  // P replaces the inventory only once every request settled and never clears it on a reload: the
  // previous counts stay on screen meanwhile (skeletons only before the first snapshot).
  let lastInventory = EMPTY_INVENTORY;
  const inventory = $derived.by<Inventory>(() => {
    if (loading) return lastInventory;
    lastInventory = {
      providers: providers.failure ? null : countStatuses(providers.data),
      models: models.failure ? null : countStatuses(models.data),
      budgets: budgets.failure ? null : countBudgets(budgets.data),
    };
    return lastInventory;
  });
  // The "updated" stamp is when this snapshot's summary arrived.
  const updatedAt = $derived(settledSummary ? summary.updatedAt : null);

  // P's refresh and period change: a new summary range and a fresh read of the three inventories.
  function reloadSnapshot(): void {
    range = rangeFor(period, new Date());
    reloading++;
    void Promise.allSettled([providers.reload(), models.reload(), budgets.reload()]).finally(() => { reloading--; });
  }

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
      reloadSnapshot();
    },
    refresh: reloadSnapshot,
  };
}
