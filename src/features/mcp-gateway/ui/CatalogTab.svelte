<script lang="ts">
  // P's CatalogTab: search and filter the catalog, then add an entry (or a custom server) to the workspace.
  import { onMount } from "svelte";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import Select from "../../../shared/ui/Select.svelte";
  import SkeletonPage from "../../../shared/ui/SkeletonPage.svelte";
  import { createCatalogTab } from "../application/catalogTab.svelte";
  import AddServerModal from "./AddServerModal.svelte";
  import TierBadge from "./TierBadge.svelte";

  let { canManage, onAdded, onError }: { canManage: boolean; onAdded: (m: string) => void; onError: (m: string | null) => void } = $props();
  // svelte-ignore state_referenced_locally
  const tab = createCatalogTab(onError);
  const ui = locale.ui;
  onMount(() => { void tab.mounted(); });

  const transportOptions = $derived([
    { value: "", label: ui("All transports") },
    { value: "http", label: ui("Remote HTTP") },
    { value: "sse", label: "SSE" },
    { value: "stdio", label: "STDIO" },
  ]);
  const tierOptions = $derived([
    { value: "", label: ui("All levels") },
    { value: "official", label: ui("Official") },
    { value: "community", label: ui("Community") },
  ]);
</script>

<div>
  <div class="mcp-toolbar">
    <label>{ui("Search")}<input bind:value={tab.q} placeholder={ui("Search the catalog")} /></label>
    <Select label={ui("Transport")} value={tab.transport} onValueChange={(v) => (tab.transport = v)} options={transportOptions} />
    <Select label={ui("Trust level")} value={tab.tier} onValueChange={(v) => (tab.tier = v)} options={tierOptions} />
    {#if canManage}<button class="admin-button admin-button-secondary" onclick={() => (tab.adding = "custom")}>{ui("Add custom server")}</button>{/if}
  </div>
  <p class="admin-help">{ui("Official means it comes from the modelcontextprotocol reference list or a publisher-verified namespace. Neither level is a security scan. Review a server before you trust it with data.")}</p>
  {#if tab.loading}
    <SkeletonPage kind="table" />
  {:else if tab.shown.length === 0}
    <p class="admin-empty">{ui("No catalog entries match.")}</p>
  {:else}
    <div class="mcp-grid">
      {#each tab.shown as e (e.id)}
        <div class="mcp-card">
          <h3>{e.name}</h3>
          <div class="mcp-card-badges">
            <TierBadge tier={e.tier} />
            <span class="admin-badge">{e.transport === "http" ? ui("Remote HTTP") : e.transport.toUpperCase()}</span>
            {#each e.categories.slice(0, 2) as c (c)}<span class="admin-badge">{c}</span>{/each}
          </div>
          <p>{e.description}</p>
          {#if e.tier !== "official"}<div class="mcp-warn">{ui("Community entry. It was not reviewed by this platform and the registry gives no security scan. Read the repository before use.")}</div>{/if}
          {#if e.transport === "stdio"}<p>{ui("Runs a local process on the gateway host. Needs the STDIO setting turned on by a platform admin.")}</p>{/if}
          <div class="mcp-card-foot">
            <span>{#if e.repository_url}<a href={e.repository_url} target="_blank" rel="noreferrer noopener">{ui("Repository")}</a>{/if}{e.license ? ` · ${e.license}` : ""}</span>
            <button class="admin-button admin-button-small" disabled={!canManage} title={canManage ? undefined : ui("You need MCP write access to add servers.")} onclick={() => (tab.adding = e)}>
              {ui("Add to workspace")}
            </button>
          </div>
        </div>
      {/each}
    </div>
  {/if}
  {#if tab.adding}
    <AddServerModal entry={tab.adding === "custom" ? null : tab.adding} onClose={() => (tab.adding = null)} onDone={(m) => { tab.adding = null; onAdded(m); }} />
  {/if}
</div>
