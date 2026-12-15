<script lang="ts">
  // P's ToolsModal: the server's tools for the signed-in user, and a runner for one tool call.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import Modal from "../../../shared/ui/Modal.svelte";
  import Select from "../../../shared/ui/Select.svelte";
  import { createToolsRunner } from "../application/serverModals.svelte";
  import type { MCPServer } from "../domain/mcpGateway";

  let { server, onClose }: { server: MCPServer; onClose: () => void } = $props();
  // svelte-ignore state_referenced_locally
  const r = createToolsRunner(server);
  const ui = locale.ui;
  // React mirrors a controlled textarea's value into its text content (defaultValue).
  const syncDefault = (el: HTMLTextAreaElement) => { el.defaultValue = r.args; };
  const toolOptions = $derived((r.tools ?? []).map((t) => ({ value: t.name, label: t.name })));
</script>

<Modal open title={ui("Tools of {name}", { name: server.name })} {onClose}>
  <div class="mcp-modal-form">
    <p class="admin-help">{ui("Runs with your own session. Results are never shared with other users.")}</p>
    {#if r.err}<div class="admin-error" role="alert">{r.err}</div>{/if}
    {#if r.tools === null && !r.err}<p>{ui("Loading...")}</p>{/if}
    {#if r.tools}
      {#if r.meta && r.meta.filtered_out > 0}<p class="admin-help">{ui("{count} tools hidden by the tool filter.", { count: r.meta.filtered_out })}</p>{/if}
      <div class="mcp-tool-list">
        {#each r.tools as t (t.name)}<div class="mcp-tool-item"><strong>{t.name}</strong>{t.description}</div>{/each}
        {#if r.tools.length === 0}<p class="admin-empty">{ui("No tools available.")}</p>{/if}
      </div>
      {#if r.tools.length > 0}
        <form class="mcp-modal-form" onsubmit={(e) => { e.preventDefault(); void r.run(); }}>
          <Select label={ui("Tool")} value={r.sel} onValueChange={(v) => (r.sel = v)} options={toolOptions} />
          <label>{ui("Arguments (JSON)")}<textarea rows={3} bind:value={r.args} class="mcp-mono" {@attach syncDefault}></textarea></label>
          <div class="admin-modal-actions"><button type="submit" class="admin-button" disabled={r.running}>{r.running ? ui("Running...") : ui("Run tool")}</button></div>
        </form>
      {/if}
      {#if r.out}<pre class="mcp-result">{r.out}</pre>{/if}
    {/if}
  </div>
</Modal>
