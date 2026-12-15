// Pure rules of the companies page (P:pages/OrganizationsPage.tsx).
import type { UiMessage } from "../../../shared/i18n/messages";
import { parseBalanceAmount } from "../../users";

export const PAGE_SIZE = 20;

export const orgsPath = (offset: number): string => `/api/v1/organizations?limit=${PAGE_SIZE}&offset=${offset}`;

// P's submit checks, in order: a finite non-zero amount, then a non-blank reference.
export function validateTopup(amount: string, reference: string): UiMessage | null {
  // Same amount rule as the users balance form.
  if (parseBalanceAmount(amount) === null) return "Enter an amount other than zero.";
  if (!reference.trim()) return "Enter the transfer or invoice reference.";
  return null;
}
