<script lang="ts">
  // P's ServersTab: the workspace servers with health, status switch and per-server actions.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import ConfirmDialog from "../../../shared/ui/ConfirmDialog.svelte";
  import { createServersTab } from "../application/serversTab.svelte";
  import type { MCPServer } from "../domain/mcpGateway";
  import ConnectModal from "./ConnectModal.svelte";
  import FilterModal from "./FilterModal.svelte";
  import HealthBadge from "./HealthBadge.svelte";
  import ToolsModal from "./ToolsModal.svelte";

  let { servers, canManage, reload, onError, onNotice }: {
    servers: MCPServer[]; canManage: boolean; reload: () => Promise<void>; onError: (m: string | null) => void; onNotice: (m: string | null) => void;
  } = $props();
  const tab = createServersTab({ reload: () => reload(), onError: (m) => onError(m), onNotice: (m) => onNotice(m) });
  const ui = locale.ui;
  const disabling = $derived(tab.toggling?.status === "active");
</script>

{#if servers.length === 0}
  <p class="admin-empty">{ui("No MCP servers yet. Add one from the Catalog tab.")}</p>
{:else}
  <div>
    <div class="admin-table-scroll"><table class="admin-table">
      <thead><tr>
        <th>{ui("Name")}</th><th>{ui("Transport")}</th><th>{ui("Credentials")}</th><th>{ui("Health")}</th><th>{ui("Status")}</th>
        <th><span class="sr-only">{ui("Actions")}</span></th>
      </tr></thead>
      <tbody>
        {#each servers as s (s.id)}
          <tr>
            <td>{s.name}<div class="mcp-mono">{s.transport === "stdio" ? `${s.command} ${s.args.join(" ")}` : s.endpoint_url}</div></td>
            <td>{s.transport === "http" ? ui("Remote HTTP") : s.transport.toUpperCase()}</td>
            <td>{s.credential_mode === "shared" ? ui("Shared") : ui("Per user")}</td>
            <td><HealthBadge health={s.health_status} />{#if s.health_error}<div class="mcp-mono">{s.health_error}</div>{/if}</td>
            <td>
              <span class="admin-switch-wrap">
                <button type="button" role="switch" aria-checked={s.status === "active"} disabled={!canManage}
                  aria-label={ui("Status of server {name}", { name: s.name })} class="admin-switch" onclick={() => (tab.toggling = s)}></button>
                <span class="admin-badge {s.status === 'active' ? 'admin-badge-active' : 'admin-badge-disabled'}">{locale.label(s.status)}</span>
              </span>
            </td>
            <td>
              <div class="admin-actions">
                <button class="admin-button admin-button-secondary admin-button-small" onclick={() => void tab.test(s)}>{ui("Test connection")}</button>
                <button class="admin-button admin-button-secondary admin-button-small" onclick={() => (tab.connecting = s)}>{ui("My credentials")}</button>
                <button class="admin-button admin-button-secondary admin-button-small" onclick={() => (tab.toolsFor = s)}>{ui("Tools")}</button>
                {#if canManage}<button class="admin-button admin-button-secondary admin-button-small" onclick={() => (tab.filterFor = s)}>{ui("Tool filter")}</button>{/if}
                {#if canManage}<button class="admin-button admin-button-danger admin-button-small" onclick={() => (tab.deleting = s)}>{ui("Delete")}</button>{/if}
              </div>
            </td>
          </tr>
        {/each}
      </tbody>
    </table></div>
    <ConfirmDialog open={!!tab.toggling} busy={tab.busy}
      title={disabling ? ui("Disable server") : ui("Enable server")}
      message={disabling ? ui("Disabling {name} closes every user's live session on it. Continue?", { name: tab.toggling?.name ?? "" }) : ui("Enable {name} for this workspace?", { name: tab.toggling?.name ?? "" })}
      confirmLabel={disabling ? ui("Disable") : ui("Enable")} danger={disabling}
      onConfirm={() => void tab.confirmToggle()} onCancel={() => (tab.toggling = null)} />
    <ConfirmDialog open={!!tab.deleting} busy={tab.busy} title={ui("Delete server")}
      message={ui("Delete {name} and revoke all sessions on it? This cannot be undone.", { name: tab.deleting?.name ?? "" })}
      confirmLabel={ui("Delete")} danger onConfirm={() => void tab.confirmDelete()} onCancel={() => (tab.deleting = null)} />
    {#if tab.connecting}<ConnectModal server={tab.connecting} onClose={() => (tab.connecting = null)} onDone={(m) => { tab.connecting = null; onNotice(m); void reload(); }} />{/if}
    {#if tab.toolsFor}<ToolsModal server={tab.toolsFor} onClose={() => (tab.toolsFor = null)} />{/if}
    {#if tab.filterFor}<FilterModal server={tab.filterFor} onClose={() => (tab.filterFor = null)} onDone={() => { tab.filterFor = null; void reload(); }} />{/if}
  </div>
{/if}
