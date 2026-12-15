<script lang="ts">
  // P's ConnectModal: the signed-in user's own credentials for one server.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import Modal from "../../../shared/ui/Modal.svelte";
  import { createConnectForm } from "../application/serverModals.svelte";
  import type { MCPServer } from "../domain/mcpGateway";

  let { server, onClose, onDone }: { server: MCPServer; onClose: () => void; onDone: (m: string) => void } = $props();
  // svelte-ignore state_referenced_locally
  const f = createConnectForm(server, onDone);
  const ui = locale.ui;
</script>

<Modal open title={ui("Connect to {name}", { name: server.name })} {onClose}>
  <LocalizedForm class="mcp-modal-form" onsubmit={(e) => { e.preventDefault(); void f.submit(); }}>
    <p class="admin-help">{ui("These credentials belong to you only. They are encrypted, never shown again, and other users cannot use them.")}</p>
    {#if f.err}<div class="admin-error" role="alert">{f.err}</div>{/if}
    {#each f.fields as field (field.name)}
      <label>{field.label || field.name}{#if field.required}<span class="admin-required"> *</span>{/if}
        <input type={field.secret ? "password" : "text"} autocomplete="off" required={field.required && server.credential_mode !== "shared"}
          value={f.vals[field.name] ?? ""} oninput={(e) => (f.vals[field.name] = e.currentTarget.value)} />
        {#if field.description}<small>{field.description}</small>{/if}
      </label>
    {/each}
    {#if f.fields.length === 0}<p>{ui("This server needs no credentials.")}</p>{/if}
    <div class="admin-modal-actions">
      <button type="button" class="admin-button admin-button-secondary" onclick={onClose}>{ui("Cancel")}</button>
      <button type="submit" class="admin-button" disabled={f.busy}>{f.busy ? ui("Connecting...") : ui("Connect")}</button>
    </div>
  </LocalizedForm>
</Modal>
