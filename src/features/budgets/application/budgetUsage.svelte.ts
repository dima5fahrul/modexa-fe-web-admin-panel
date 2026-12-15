// Usage of one budget, read when its row is shown (P:pages/BudgetsPage.tsx reads every budget's usage
// in load()). A failed read gives null, like the prototype's skipped entry.
import { createApiResource } from "../../../shared/application/resource.svelte";
import { usagePath } from "../data/budgetsRepository";
import type { Budget, BudgetUsage } from "../domain/budgets";

export function createBudgetUsage(budget: () => Budget) {
  // Per-row read with gcTime 0: revisiting a page re-reads its usage (P reads all once per load()).
  const usage = createApiResource<BudgetUsage>(() => usagePath(budget().id));
  const current = $derived(usage.failure ? null : usage.data);
  return {
    get current() { return current; },
    get over() { return current !== null && current.usage_current >= budget().limit_value; },
  };
}
