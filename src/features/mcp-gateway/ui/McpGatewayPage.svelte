<script lang="ts">
  // Counterpart of P:pages/MCPGatewayPage.tsx. Tabs: Catalog, Workspace servers, Sessions, Virtual MCPs,
  // Settings. Every tab gets the shared servers, canManage and the page's error/notice setters.
  import type { Snippet } from "svelte";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import { createMcpGateway } from "../application/mcpGateway.svelte";
  import type { TabId } from "../domain/mcpGateway";
  import CatalogTab from "./CatalogTab.svelte";
  import ServersTab from "./ServersTab.svelte";
  import SessionsTab from "./SessionsTab.svelte";
  import SettingsTab from "./SettingsTab.svelte";
  import VirtualTab from "./VirtualTab.svelte";
  import "../../../shared/ui/styles/admin.css";
  import "../../../shared/ui/styles/mcp.css";

  let { children }: { children?: Snippet } = $props();

  const page = createMcpGateway();
  const ui = locale.ui;
  const tabs = $derived<{ id: TabId; label: string }[]>([
    { id: "catalog", label: ui("Catalog") },
    { id: "servers", label: ui("Workspace servers") },
    { id: "sessions", label: ui("Sessions") },
    { id: "virtual", label: ui("Virtual MCPs") },
    { id: "settings", label: ui("Settings") },
  ]);
</script>

<div class="admin-page">
  <h1>{ui("MCP Gateway")}</h1>
  <p class="admin-page-sub">{ui("Add MCP servers from the catalog, connect with your own credentials, and keep every user's session separate.")}</p>
  {#if page.error}<div class="admin-error" role="alert">{page.error}</div>{/if}
  {#if page.notice}<div class="admin-success" role="status">{page.notice}</div>{/if}
  <div class="mcp-tabs" role="tablist">
    {#each tabs as x (x.id)}
      <button role="tab" type="button" class="mcp-tab" aria-selected={page.tab === x.id} onclick={() => (page.tab = x.id)}>{x.label}</button>
    {/each}
  </div>
  {#if page.tab === "catalog"}<CatalogTab canManage={page.canManage} onAdded={page.onAdded} onError={page.setError} />{/if}
  {#if page.tab === "servers"}<ServersTab servers={page.servers} canManage={page.canManage} reload={page.loadServers} onError={page.setError} onNotice={page.setNotice} />{/if}
  {#if page.tab === "sessions"}<SessionsTab servers={page.servers} onError={page.setError} onNotice={page.setNotice} />{/if}
  {#if page.tab === "virtual"}<VirtualTab servers={page.servers} onError={page.setError} />{/if}
  {#if page.tab === "settings"}<SettingsTab canManage={page.canManage} onError={page.setError} onNotice={page.setNotice} />{/if}
</div>
{@render children?.()}
