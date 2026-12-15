<script lang="ts">
  // The "Adjust balance" modal of P:pages/OrganizationsPage.tsx.
  import { formatUsd } from "../../users";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import Modal from "../../../shared/ui/Modal.svelte";
  import type { OrganizationsState } from "../application/organizations.svelte";

  let { page }: { page: OrganizationsState } = $props();
  const ui = locale.ui;
</script>

<Modal open={page.target !== null} title={ui("Adjust balance")} onClose={page.closeBalance}>
  <LocalizedForm class="admin-form admin-modal-form" onsubmit={(e) => { e.preventDefault(); void page.submit(); }}>
    {#if page.formError}<div class="admin-error" role="alert">{locale.feedback(page.formError)}</div>{/if}
    <p class="admin-modal-message">{page.target?.name}: {formatUsd(page.target?.balance_usd ?? 0, locale.intlLocale)}</p>
    <label>{ui("Amount (USD) *")}<input type="number" inputmode="decimal" step="any" required bind:value={() => page.amount, (v) => (page.amount = v == null ? "" : String(v))} /></label>
    <label>{ui("Transfer or invoice reference")} *<input bind:value={page.reference} maxlength={100} required /></label>
    <label>{ui("Note")}<input bind:value={page.note} maxlength={300} /></label>
    <p class="user-note">{ui("A positive amount is recorded as a purchase with an invoice. A negative amount is a correction.")}</p>
    <div class="admin-modal-actions">
      <button type="button" class="admin-button admin-button-secondary" onclick={page.closeBalance}>{ui("Cancel")}</button>
      <button class="admin-button" type="submit" disabled={page.busy}>{page.busy ? ui("Saving...") : ui("Save changes")}</button>
    </div>
  </LocalizedForm>
</Modal>
