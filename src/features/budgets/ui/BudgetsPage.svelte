<script lang="ts">
  // Counterpart of P:pages/BudgetsPage.tsx: create a budget, list budgets with their usage.
  import type { Snippet } from "svelte";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import { createBudgetForm } from "../application/budgetForm.svelte";
  import { createBudgets } from "../application/budgets.svelte";
  import BudgetForm from "./BudgetForm.svelte";
  import BudgetsTable from "./BudgetsTable.svelte";
  import "../../../shared/ui/styles/admin.css";

  let { children }: { children?: Snippet } = $props();

  const page = createBudgets();
  const form = createBudgetForm(page);
  const ui = locale.ui;
</script>

<section class="admin-page">
  <h1>{ui("Budgets and Limits")}</h1>
  <p class="admin-page-sub">{ui("Budgets: set a USD or token limit per provider, model or customer. Requests are blocked once the limit is reached.")}</p>
  {#if page.error}<div class="admin-error" role="alert">{locale.feedback(page.error)}</div>{/if}

  <BudgetForm {form} />
  <BudgetsTable {page} />
</section>
{@render children?.()}
