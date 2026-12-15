<script lang="ts">
  // P's FilterModal: the allow and deny lists of a server's tools.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import Modal from "../../../shared/ui/Modal.svelte";
  import { createFilterForm } from "../application/serverModals.svelte";
  import type { MCPServer } from "../domain/mcpGateway";

  let { server, onClose, onDone }: { server: MCPServer; onClose: () => void; onDone: () => void } = $props();
  // svelte-ignore state_referenced_locally
  const f = createFilterForm(server, onDone);
  const ui = locale.ui;
</script>

<Modal open title={ui("Tool filter for {name}", { name: server.name })} {onClose}>
  <LocalizedForm class="mcp-modal-form" onsubmit={(e) => { e.preventDefault(); void f.submit(); }}>
    {#if f.err}<div class="admin-error" role="alert">{f.err}</div>{/if}
    <label>{ui("Allow list (comma separated, empty means all)")}<input bind:value={f.allow} /></label>
    <label>{ui("Deny list (comma separated)")}<input bind:value={f.deny} /></label>
    <p class="admin-help">{ui("The deny list wins over the allow list. Blocked tools are hidden from the list and rejected on call.")}</p>
    <div class="admin-modal-actions">
      <button type="button" class="admin-button admin-button-secondary" onclick={onClose}>{ui("Cancel")}</button>
      <button type="submit" class="admin-button">{ui("Save")}</button>
    </div>
  </LocalizedForm>
</Modal>
