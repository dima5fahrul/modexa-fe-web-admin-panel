<script lang="ts">
  // P's VirtualTab: group workspace servers into one virtual MCP, and list the existing ones.
  import { onMount } from "svelte";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import { createVirtualTab } from "../application/sessionsTab.svelte";
  import type { MCPServer } from "../domain/mcpGateway";

  let { servers, onError }: { servers: MCPServer[]; onError: (m: string | null) => void } = $props();
  const tab = createVirtualTab((m) => onError(m));
  const ui = locale.ui;
  onMount(() => { void tab.load(); });
</script>

<div>
  <LocalizedForm class="admin-form" onsubmit={(e) => { e.preventDefault(); void tab.create(); }}>
    <label>{ui("Virtual MCP name")}<input bind:value={tab.name} required /></label>
    <fieldset class="admin-fieldset admin-full-width">
      <legend>{ui("Member servers")}</legend>
      {#each servers as s (s.id)}
        <label class="admin-checkbox-label">
          <input type="checkbox" checked={tab.members.includes(s.id)} onchange={() => tab.toggle(s.id)} />
          {s.name}
        </label>
      {/each}
      {#if servers.length === 0}<p class="admin-page-sub">{ui("No MCP servers yet.")}</p>{/if}
    </fieldset>
    <button class="admin-button" type="submit" disabled={tab.busy || tab.members.length === 0}>{tab.busy ? ui("Checking and creating...") : ui("Create virtual MCP")}</button>
  </LocalizedForm>
  <div class="admin-table-scroll"><table class="admin-table">
    <thead><tr><th>{ui("Name")}</th><th>{ui("Members")}</th><th>{ui("Created")}</th></tr></thead>
    <tbody>{#each tab.items as v (v.id)}<tr><td>{v.name}</td><td>{v.member_server_ids.length}</td><td>{new Date(v.created_at).toLocaleString(locale.intlLocale)}</td></tr>{/each}</tbody>
  </table></div>
</div>
