// The create form of P:pages/BudgetsPage.tsx: fields, validation shown after a submit, and the POST.
import { locale } from "../../../shared/i18n/locale.svelte";
import { createBudget } from "../data/budgetsRepository";
import { apiScope, checkLimit, shortID } from "../domain/budgets";
import { codeOr } from "../../../shared/application/codeOr";
import type { BudgetsState } from "./budgets.svelte";

// Shape of SearchMultiSelect's MultiOption.
export interface TargetOption { value: string; label: string; hint?: string }

export function createBudgetForm(page: BudgetsState) {
  let scopeType = $state("model");
  let targets = $state<string[]>([]);
  let limitType = $state("cost");
  let limitValue = $state("");
  let period = $state("monthly");
  let touched = $state(false);
  let creating = $state(false);

  const options = $derived.by((): TargetOption[] => {
    const opts = page.opts;
    if (scopeType === "provider") return opts.providers.map((p) => ({ value: p.id, label: p.name }));
    if (scopeType === "model") {
      const pn = new Map(opts.providers.map((p) => [p.id, p.name]));
      return opts.models.map((m) => ({ value: m.id, label: m.name, hint: pn.get(m.provider_id ?? "") }));
    }
    return opts.users.map((u) => ({ value: u.id, label: `${u.name} #${shortID(u.id)}`, hint: u.email }));
  });
  const limitErr = $derived(touched ? checkLimit(limitType, limitValue) : null);
  const targetErr = $derived(touched && targets.length === 0);

  return {
    get scopeType() { return scopeType; },
    setScopeType(v: string) { scopeType = v; targets = []; },
    get targets() { return targets; },
    set targets(v: string[]) { targets = v; },
    get limitType() { return limitType; },
    set limitType(v: string) { limitType = v; },
    get limitValue() { return limitValue; },
    // A comma typed for decimals becomes a dot, as in the prototype's onChange.
    set limitValue(v: string) { limitValue = v.replace(/,/g, "."); },
    get period() { return period; },
    set period(v: string) { period = v; },
    get creating() { return creating; },
    get options() { return options; },
    get limitErr() { return limitErr; },
    get targetErr() { return targetErr; },
    async submit() {
      touched = true;
      page.setError(null);
      if (checkLimit(limitType, limitValue) || targets.length === 0) return;
      creating = true;
      try {
        await createBudget({ scope_type: apiScope(scopeType), target_ids: targets, limit_type: limitType, limit_input: limitValue, period });
        targets = [];
        limitValue = "";
        touched = false;
        await page.reload();
      } catch (err) {
        page.setError(codeOr(err, () => locale.ui("Could not save changes. Try again.")));
      } finally {
        creating = false;
      }
    },
  };
}

export type BudgetFormState = ReturnType<typeof createBudgetForm>;
