// Labels of the budget periods, scopes and token amounts shown by P:pages/BudgetsPage.tsx.
import { locale } from "../../../shared/i18n/locale.svelte";

export function periodLabel(p: string): string {
  switch (p) {
    case "5h": return locale.ui("5 Hours");
    case "daily": return locale.ui("Daily");
    case "weekly": return locale.ui("Weekly (7 days)");
    case "monthly": return locale.ui("Monthly");
    case "permanent": return locale.ui("Permanent");
    default: return p;
  }
}

export function scopeLabel(t: string): string {
  if (t === "user") return locale.ui("Customer");
  if (t === "customer") return locale.ui("Customer (tenant)");
  return locale.label(t);
}

// Token wording passed to formatLimit.
export const tokens = (value: string): string => locale.ui("{value}M tokens", { value });
