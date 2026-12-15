<script lang="ts">
  // The "Current usage" and "Resets" cells of one budget row (P:pages/BudgetsPage.tsx). A failed or
  // pending usage read shows "-" in both, as in the prototype.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import { createBudgetUsage } from "../application/budgetUsage.svelte";
  import { formatLimit, type Budget } from "../domain/budgets";

  let { budget }: { budget: Budget } = $props();
  const usage = createBudgetUsage(() => budget);
  const u = $derived(usage.current);
  const over = $derived(usage.over);
  const tokens = (value: string) => locale.ui("{value}M tokens", { value });
</script>

<td>
  {#if u}
    <span class={over ? "admin-badge admin-badge-revoked" : "admin-badge admin-badge-active"}>
      {formatLimit(budget.limit_type, u.usage_current, locale.intlLocale, tokens)}
    </span>
  {:else}
    -
  {/if}
</td>
<td>{u ? (u.period_resets_at ? new Date(u.period_resets_at).toLocaleString(locale.intlLocale) : locale.ui("Never")) : "-"}</td>
