<script lang="ts">
  // The create form of P:pages/BudgetsPage.tsx.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import SearchMultiSelect from "../../../shared/ui/SearchMultiSelect.svelte";
  import Select from "../../../shared/ui/Select.svelte";
  import type { BudgetFormState } from "../application/budgetForm.svelte";
  import { PERIODS, UI_SCOPES } from "../domain/budgets";
  import { periodLabel } from "./periodLabel";

  let { form }: { form: BudgetFormState } = $props();
  const ui = locale.ui;

  const scopeLabels = $derived<Record<string, string>>({ provider: ui("Provider"), model: ui("Model"), customer: ui("Customer") });
  const scopeOptions = $derived(UI_SCOPES.map((s) => ({ value: s, label: scopeLabels[s] })));
  const limitOptions = $derived([{ value: "cost", label: ui("Cost (USD)") }, { value: "token", label: ui("Token") }]);
  const periodOptions = $derived(PERIODS.map((p) => ({ value: p, label: periodLabel(p) })));
  const pickerLabel = $derived(form.scopeType === "provider" ? ui("Select providers") : form.scopeType === "model" ? ui("Select models") : ui("Select a customer"));
  const cost = $derived(form.limitType === "cost");
</script>

<LocalizedForm class="admin-form" novalidate onsubmit={(e) => { e.preventDefault(); void form.submit(); }}>
  <Select label={ui("Scope type")} value={form.scopeType} onValueChange={form.setScopeType} options={scopeOptions} />
  <div class="admin-field">
    {form.scopeType === "provider" ? ui("Providers") : form.scopeType === "model" ? ui("Models") : ui("Customer (registered user)")}
    <SearchMultiSelect
      options={form.options}
      selected={form.targets}
      onChange={(next) => { form.targets = next; }}
      placeholder={pickerLabel}
      label={pickerLabel}
      single={form.scopeType === "customer"}
      invalid={form.targetErr}
    />
    {#if form.scopeType === "customer"}<small>{ui("Customer names can repeat, so every customer shows the first 8 characters of its id.")}</small>{/if}
    {#if form.targetErr}<small role="alert" class="admin-error">{ui("Select at least one target.")}</small>{/if}
  </div>
  <Select label={ui("Limit type")} value={form.limitType} onValueChange={(v) => { form.limitType = v; }} options={limitOptions} />
  <label>
    {cost ? ui("Limit in USD") : ui("Limit in millions of tokens (per 1M)")}
    <input
      inputmode="decimal"
      autocomplete="off"
      value={form.limitValue}
      aria-invalid={form.limitErr ? true : undefined}
      oninput={(e) => { form.limitValue = e.currentTarget.value; e.currentTarget.value = form.limitValue; }}
      placeholder={cost ? "12.50" : "2.5M"}
    />
    <small>{cost ? ui("Use a dot for decimals; a comma is converted to a dot. Example: 12.50") : ui("Count in millions of tokens. 2.5 or 2.5M means 2,500,000 tokens.")}</small>
    {#if form.limitErr}<small role="alert" class="admin-error">{ui(form.limitErr)}</small>{/if}
  </label>
  <Select label={ui("Period")} value={form.period} onValueChange={(v) => { form.period = v; }} options={periodOptions} />
  <p class="admin-full-width admin-page-sub">
    {ui("When the limit is reached, requests are always blocked.")}{#if form.period === "permanent"}{" "}{ui("Permanent: a hard lifetime limit that never resets.")}{/if}
  </p>
  <button class="admin-button" type="submit" disabled={form.creating}>
    {form.creating ? ui("Creating...") : ui("Create budget")}
  </button>
</LocalizedForm>
