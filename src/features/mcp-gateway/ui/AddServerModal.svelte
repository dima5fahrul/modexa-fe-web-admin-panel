<script lang="ts">
  // P's AddServerModal: add a catalog entry (fields prefilled) or a custom server to the workspace.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import Modal from "../../../shared/ui/Modal.svelte";
  import Select from "../../../shared/ui/Select.svelte";
  import { createAddServerForm } from "../application/serverModals.svelte";
  import type { CatalogEntry } from "../domain/mcpGateway";

  let { entry, onClose, onDone }: { entry: CatalogEntry | null; onClose: () => void; onDone: (m: string) => void } = $props();
  // svelte-ignore state_referenced_locally
  const f = createAddServerForm(entry, onDone);
  const ui = locale.ui;

  const transportOptions = $derived([
    { value: "http", label: ui("Remote HTTP") },
    { value: "sse", label: "SSE" },
    { value: "stdio", label: "STDIO" },
  ]);
  const authOptions = $derived([
    { value: "none", label: ui("No authentication") },
    { value: "api_key", label: ui("API key") },
    { value: "headers", label: ui("Custom headers") },
    { value: "oauth", label: ui("OAuth") },
  ]);
  const modeOptions = $derived([
    { value: "per_user", label: ui("Each user supplies their own") },
    { value: "shared", label: ui("One shared credential set (every user still gets a separate session)") },
  ]);
</script>

<Modal open title={entry ? ui("Add {name}", { name: entry.name }) : ui("Add custom server")} {onClose}>
  <LocalizedForm class="mcp-modal-form" onsubmit={(e) => { e.preventDefault(); void f.submit(); }}>
    {#if entry && entry.tier !== "official"}<div class="mcp-warn">{ui("Community entry. It was not reviewed by this platform and the registry gives no security scan. Read the repository before use.")}</div>{/if}
    {#if f.err}<div class="admin-error" role="alert">{f.err}</div>{/if}
    <label>{ui("Server name")}<input bind:value={f.name} required /></label>
    {#if !entry}<Select label={ui("Transport")} value={f.transport} onValueChange={(v) => (f.transport = v)} options={transportOptions} />{/if}
    {#if f.transport === "stdio"}
      <label>{ui("Command")}<input bind:value={f.command} required readonly={!!entry} /></label>
      <label>{ui("Arguments")}<input bind:value={f.args} /></label>
      <p class="admin-help">{ui("STDIO runs a process on the gateway host. It only works when a platform admin turned STDIO on and the command is in the allowlist.")}</p>
    {:else}
      <label>{ui("Endpoint URL")}<input type="url" bind:value={f.url} placeholder="https://example.com/mcp" required /></label>
    {/if}
    {#if !entry}<Select label={ui("Authentication")} value={f.authType} onValueChange={(v) => (f.authType = v)} options={authOptions} />{/if}
    <Select label={ui("Credentials")} value={f.mode} onValueChange={(v) => (f.mode = v)} options={modeOptions} />
    {#if f.mode === "shared"}
      {#each f.sharedFields as field (field.name)}
        <label>{field.label || field.name}
          <input type={field.secret ? "password" : "text"} autocomplete="off" value={f.shared[field.name] ?? ""} oninput={(e) => (f.shared[field.name] = e.currentTarget.value)} />
        </label>
      {/each}
    {/if}
    <div class="admin-modal-actions">
      <button type="button" class="admin-button admin-button-secondary" onclick={onClose}>{ui("Cancel")}</button>
      <button type="submit" class="admin-button" disabled={f.busy}>{f.busy ? ui("Adding...") : ui("Add server")}</button>
    </div>
  </LocalizedForm>
</Modal>
