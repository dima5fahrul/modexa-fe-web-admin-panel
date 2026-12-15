// State of the budgets page (P:pages/BudgetsPage.tsx): the list and scope options read on open, client
// paging, the delete action and the page error. Each row reads its own usage (BudgetUsageCells);
// reload() refetches the list and every usage on screen, like the prototype's load().
import { createListPager } from "../../../shared/application/listPager.svelte";
import { codeOr } from "../../../shared/application/codeOr";
import { createApiResource, refetchActivePaths } from "../../../shared/application/resource.svelte";
import { locale } from "../../../shared/i18n/locale.svelte";
import { BUDGETS_PATH, deleteBudget, isUsagePath, SCOPE_OPTIONS_PATH } from "../data/budgetsRepository";
import { targetNames, type Budget, type ScopeOptions } from "../domain/budgets";

const NO_OPTIONS: ScopeOptions = { providers: [], models: [], users: [] };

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
      refetchActivePaths(isUsagePath),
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
