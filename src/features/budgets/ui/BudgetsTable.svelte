<script lang="ts">
  // The budget table of P:pages/BudgetsPage.tsx with client paging.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import Pagination from "../../../shared/ui/Pagination.svelte";
  import type { BudgetsState } from "../application/budgets.svelte";
  import { budgetTargets, formatLimit } from "../domain/budgets";
  import BudgetUsageCells from "./BudgetUsageCells.svelte";
  import { periodLabel, scopeLabel, tokens } from "./labels";

  let { page }: { page: BudgetsState } = $props();
  const ui = locale.ui;
</script>

<div class="admin-table-scroll"><table class="admin-table">
  <thead>
    <tr>
      <th>{ui("Scope")}</th>
      <th>{ui("Targets")}</th>
      <th>{ui("Limit")}</th>
      <th>{ui("Period")}</th>
      <th>{ui("Current usage")}</th>
      <th>{ui("Resets")}</th>
      <th><span class="sr-only">{ui("Actions")}</span></th>
    </tr>
  </thead>
  <tbody>
    {#each page.pager.pageItems as b (b.id)}
      <tr>
        <td>{scopeLabel(b.scope_type)}</td>
        <td>{budgetTargets(b, page.names)}</td>
        <td>{formatLimit(b.limit_type, b.limit_value, locale.intlLocale, tokens)}</td>
        <td>{periodLabel(b.period)}</td>
        <BudgetUsageCells budget={b} />
        <td>
          <button class="admin-button admin-button-danger" onclick={() => page.remove(b.id)}> {ui("Delete")} </button>
        </td>
      </tr>
    {/each}
  </tbody>
</table></div>
<Pagination page={page.pager.page} pageSize={page.pager.pageSize} pageCount={page.pager.pageCount} total={page.pager.total} onPage={page.pager.setPage} onPageSize={page.pager.setPageSize} />
