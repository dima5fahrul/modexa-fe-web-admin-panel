<script lang="ts">
  // Per-provider outcome of the last sync (P:pages/ModelCatalogPage.tsx), with a readable detail.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import type { ModelCatalogState } from "../application/modelCatalog.svelte";
  import type { SyncResult } from "../data/modelCatalogRepository";

  let { page, result }: { page: ModelCatalogState; result: SyncResult } = $props();
  const ui = locale.ui;

  function syncDetail(detail: string) {
    if (detail.startsWith("model listing not implemented")) return ui("Model sync is unavailable for this provider.");
    if (detail === "no active provider key to authenticate the sync call") return ui("Add an active provider key to sync models.");
    if (detail === "failed to decrypt provider key") return ui("The provider key could not be read.");
    if (detail.startsWith("sync upserted but disable-missing")) return ui("Models synced, but unavailable models could not be disabled.");
    return ui("Sync failed. Try again.");
  }
</script>

<div class="admin-table-scroll"><table class="admin-table">
  <thead>
    <tr>
      <th>{ui("Provider")}</th>
      <th>{ui("Status")}</th>
      <th>{ui("Synced")}</th>
      <th>{ui("Details")}</th>
    </tr>
  </thead>
  <tbody>
    {#each result.providers as r (r.provider_id)}
      <tr>
        <td>{page.providerName(r.provider_id)}</td>
        <td>{locale.label(r.status)}</td>
        <td>{r.synced}</td>
        <td>{#if r.detail}<span>{syncDetail(r.detail)}</span><details><summary>{ui("Technical details")}</summary><code>{r.detail}</code></details>{/if}</td>
      </tr>
    {/each}
  </tbody>
</table></div>
