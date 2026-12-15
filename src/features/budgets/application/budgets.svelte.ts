// State of the budgets page (P:pages/BudgetsPage.tsx): the list and scope options read on open, client
// paging, the delete action and the page error. Each row reads its own usage (BudgetUsageCells);
// reload() refetches the list and every usage on screen, like the prototype's load().
import { createListPager } from "../../../shared/application/listPager.svelte";
import { queryClient } from "../../../shared/application/queryClient";
import { createApiResource } from "../../../shared/application/resource.svelte";
import { ApiError } from "../../../shared/data/apiClient";
import { locale } from "../../../shared/i18n/locale.svelte";
import { BUDGETS_PATH, deleteBudget, SCOPE_OPTIONS_PATH } from "../data/budgetsRepository";
import { targetNames, type Budget, type ScopeOptions } from "../domain/budgets";

// An ApiError's code (shown through feedback()), or the given sentence.
export const codeOr = (err: unknown, fallback: () => string): string => (err instanceof ApiError ? err.code : fallback());

const NO_OPTIONS: ScopeOptions = { providers: [], models: [], users: [] };
const isUsageKey = (key: readonly unknown[]): boolean => {
  const path = String(key[1]);
  return path.startsWith(`${BUDGETS_PATH}/`) && path.endsWith("/usage");
};

export function createBudgets() {
  const list = createApiResource<Budget[] | null>(() => BUDGETS_PATH);
  // A failed scope-options read is ignored (empty pickers), as in the prototype.
  const scopeOptions = createApiResource<ScopeOptions>(() => SCOPE_OPTIONS_PATH);
  // P has one `error`: load() sets it on failure (a successful load never clears it); create and
  // delete clear it when they start. Until the first setError the initial load's error is shown.
  let error = $state<string | null>(null);
  let initialLoad = $state(true);

  const budgets = $derived(list.data ?? []);
  const opts = $derived(scopeOptions.data ?? NO_OPTIONS);
  const names = $derived(targetNames(opts));
  const loadError = $derived(list.failure ? codeOr(list.failure, () => locale.ui("Could not load data. Try again.")) : null);
  const pager = createListPager(() => budgets, () => "", 20);

  function setError(v: string | null) {
    initialLoad = false;
    error = v;
  }
  async function reload() {
    await Promise.all([
      list.reload(),
      queryClient.refetchQueries({ predicate: (q) => isUsageKey(q.queryKey), type: "active" }),
    ]);
    if (list.failure) setError(loadError);
  }

  return {
    get opts() { return opts; },
    get names() { return names; },
    get error() { return initialLoad ? loadError : error; },
    pager,
    setError,
    reload,
    async remove(id: string) {
      setError(null);
      try {
        await deleteBudget(id);
        await reload();
      } catch (err) {
        setError(codeOr(err, () => locale.ui("Could not save changes. Try again.")));
      }
    },
  };
}

export type BudgetsState = ReturnType<typeof createBudgets>;
