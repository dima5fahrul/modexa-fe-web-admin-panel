<script lang="ts">
  // P's SessionsTab: every user's own session per server, with reconnect and revoke.
  import { untrack } from "svelte";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import ConfirmDialog from "../../../shared/ui/ConfirmDialog.svelte";
  import SkeletonPage from "../../../shared/ui/SkeletonPage.svelte";
  import { createSessionsTab } from "../application/sessionsTab.svelte";
  import { sessionBadge, type MCPServer } from "../domain/mcpGateway";

  let { servers, onError, onNotice }: { servers: MCPServer[]; onError: (m: string | null) => void; onNotice: (m: string | null) => void } = $props();
  const tab = createSessionsTab((m) => onError(m), (m) => onNotice(m));
  const ui = locale.ui;
  // P reads the sessions on mount and again whenever the workspace servers change (a network read).
  $effect(() => { void servers; untrack(() => void tab.load()); });
</script>

{#if tab.loading}
  <SkeletonPage kind="table" />
{:else if tab.rows.length === 0}
  <p class="admin-empty">{ui("No sessions yet. Connect to a server first.")}</p>
{:else}
  <div>
    <p class="admin-help">{ui("Each row is one user's own connection to one server. Credentials are kept encrypted and are never shown.")}</p>
    <div class="admin-table-scroll"><table class="admin-table">
      <thead><tr>
        <th>{ui("Server")}</th><th>{ui("User")}</th><th>{ui("Status")}</th><th>{ui("Live")}</th><th>{ui("Calls")}</th><th>{ui("Last used")}</th><th>{ui("Credential fields")}</th>
        <th><span class="sr-only">{ui("Actions")}</span></th>
      </tr></thead>
      <tbody>
        {#each tab.rows as s (s.id)}
          <tr>
            <td>{s.server_name}</td>
            <td>{s.user_email}</td>
            <td><span class="admin-badge {sessionBadge(s.status)}">{s.status === "connected" ? ui("Connected") : s.status === "error" ? ui("Failed") : locale.label(s.status)}</span>{#if s.last_error}<div class="mcp-mono">{s.last_error}</div>{/if}</td>
            <td>{s.live ? ui("Yes") : ui("No")}</td>
            <td>{s.call_count}</td>
            <td>{s.last_used_at ? new Date(s.last_used_at).toLocaleString(locale.intlLocale) : "-"}</td>
            <td class="mcp-mono">{s.credential_keys.join(", ") || "-"}</td>
            <td>
              <div class="admin-actions">
                {#if s.status !== "revoked"}<button class="admin-button admin-button-secondary admin-button-small" onclick={() => void tab.reconnect(s)}>{ui("Reconnect")}</button>{/if}
                {#if s.status !== "revoked"}<button class="admin-button admin-button-danger admin-button-small" onclick={() => (tab.revoking = s)}>{ui("Revoke")}</button>{/if}
              </div>
            </td>
          </tr>
        {/each}
      </tbody>
    </table></div>
    <ConfirmDialog open={!!tab.revoking} busy={tab.busy} title={ui("Revoke session")}
      message={ui("Revoke the session of {user} on {server}? The stored credential is deleted and they must connect again.", { user: tab.revoking?.user_email ?? "", server: tab.revoking?.server_name ?? "" })}
      confirmLabel={ui("Revoke")} danger onConfirm={() => void tab.revoke()} onCancel={() => (tab.revoking = null)} />
  </div>
{/if}
