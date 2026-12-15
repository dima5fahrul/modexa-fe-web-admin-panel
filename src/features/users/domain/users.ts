// Pure rules of the users page (P:pages/UsersPage.tsx).

export interface AdminUser {
  id: string;
  customer_id: string | null;
  email: string;
  name: string;
  status: string;
  created_at: string;
  balance_usd?: number;
}

// The balance form's amount: null when it is not a finite number or is zero (P's submit check).
export function parseBalanceAmount(raw: string): number | null {
  const value = Number(raw);
  return Number.isFinite(value) && value !== 0 ? value : null;
}

export const formatUsd = (v: number, intlLocale: string): string =>
  new Intl.NumberFormat(intlLocale, { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(v);
