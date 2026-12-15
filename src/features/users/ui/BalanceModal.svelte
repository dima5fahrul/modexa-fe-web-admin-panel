<script lang="ts">
  // The "Adjust balance" modal of P:pages/UsersPage.tsx.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import Modal from "../../../shared/ui/Modal.svelte";
  import type { BalanceDialog } from "../application/balance.svelte";
  import { formatUsd } from "../domain/users";

  let { dialog }: { dialog: BalanceDialog } = $props();
  const ui = locale.ui;
</script>

<Modal open={dialog.target !== null} title={ui("Adjust balance")} onClose={dialog.close}>
  <LocalizedForm class="admin-form admin-modal-form" onsubmit={(e) => { e.preventDefault(); void dialog.submit(); }}>
    {#if dialog.error}<div class="admin-error" role="alert">{locale.feedback(dialog.error)}</div>{/if}
    {#if dialog.target}
      <p class="admin-modal-message">{ui("{name}: current balance {balance}", { name: dialog.target.user.name, balance: formatUsd(dialog.target.user.balance_usd ?? 0, locale.intlLocale) })}</p>
    {/if}
    <label>{ui("Amount (USD) *")}
      <input type="number" step="any" required bind:value={() => dialog.amount, (v) => (dialog.amount = v == null ? "" : String(v))} placeholder="25 / -10" />
    </label>
    <p class="user-note">{ui("Use a positive amount to add credit and a negative amount to deduct it.")}</p>
    <label>{ui("Note")}
      <input bind:value={dialog.note} maxlength={200} />
    </label>
    <div class="admin-modal-actions">
      <button type="button" class="admin-button admin-button-secondary" onclick={dialog.close}>{ui("Cancel")}</button>
      <button class="admin-button" type="submit" disabled={dialog.busy}>{dialog.busy ? ui("Saving...") : ui("Save balance")}</button>
    </div>
  </LocalizedForm>
</Modal>
