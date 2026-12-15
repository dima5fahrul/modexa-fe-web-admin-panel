// The balance modal of P:pages/UsersPage.tsx: the target user, the form and its own error.
import { ApiError } from "../../../shared/data/apiClient";
import { locale } from "../../../shared/i18n/locale.svelte";
import { adjustBalance } from "../data/usersRepository";
import { parseBalanceAmount, type AdminUser } from "../domain/users";

export function createBalanceDialog() {
  let target = $state<{ user: AdminUser; reload: () => Promise<void> } | null>(null);
  let amount = $state("");
  let note = $state("");
  let busy = $state(false);
  let error = $state<string | null>(null);

  return {
    get target() { return target; },
    get amount() { return amount; },
    set amount(v: string) { amount = v; },
    get note() { return note; },
    set note(v: string) { note = v; },
    get busy() { return busy; },
    get error() { return error; },
    open(user: AdminUser, reload: () => Promise<void>) {
      amount = "";
      note = "";
      error = null;
      target = { user, reload };
    },
    close() { target = null; },
    async submit() {
      if (!target) return;
      const value = parseBalanceAmount(amount);
      if (value === null) { error = locale.ui("Enter an amount other than zero."); return; }
      busy = true;
      error = null;
      try {
        await adjustBalance(target.user.id, value, note);
        await target.reload();
        target = null;
      } catch (err) {
        error = err instanceof ApiError ? locale.feedback(err.code) : locale.ui("Could not save changes. Try again.");
      } finally {
        busy = false;
      }
    },
  };
}

export type BalanceDialog = ReturnType<typeof createBalanceDialog>;
