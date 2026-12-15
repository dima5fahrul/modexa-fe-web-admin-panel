<script lang="ts">
  // Counterpart of P:pages/ModelCatalogPage.tsx: sync models from the providers, then search, edit and toggle them.
  import type { Snippet } from "svelte";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import { p } from "../../../shared/routing/router";
  import { createModelCatalog } from "../application/modelCatalog.svelte";
  import EditModelModal from "./EditModelModal.svelte";
  import ModelConfirm from "./ModelConfirm.svelte";
  import ModelsTable from "./ModelsTable.svelte";
  import SyncResultTable from "./SyncResultTable.svelte";
  import "../../../shared/ui/styles/admin.css";

  let { children }: { children?: Snippet } = $props();

  const page = createModelCatalog();
  const ui = locale.ui;
</script>

<section class="admin-page">
  <h1>{ui("Model Catalog")}</h1>
  <p class="admin-page-sub">{ui("Sync models from your providers, then enable or disable them.")}</p>
  {#if page.error}<div class="admin-error" role="alert">{locale.feedback(page.error)}</div>{/if}

  <div class="admin-inline-form">
    <button class="admin-button" onclick={() => page.sync()} disabled={page.syncing || (page.loaded && page.providers.length === 0)}>
      {page.syncing ? ui("Syncing...") : ui("Sync models")}
    </button>
  </div>

  {#if page.loaded && page.providers.length === 0}
    <p class="admin-page-sub">
      {ui("No providers yet. Add a provider first, then sync its models.")}{" "}
      <a href={p("/models/providers")}>{ui("Go to Model Providers")}</a>
    </p>
  {/if}

  {#if page.syncResult && page.syncResult.providers.length === 0 && page.providers.length > 0}
    <p class="admin-page-sub">{ui("No active provider to sync.")}</p>
  {/if}

  {#if page.syncResult && page.syncResult.providers.length > 0}<SyncResultTable {page} result={page.syncResult} />{/if}

  <div class="admin-inline-form">
    <label>
      <span class="sr-only">{ui("Search models")}</span>
      <input type="search" bind:value={page.query} placeholder={ui("Search by name, price or context window")} />
    </label>
  </div>
  {#if page.loaded && page.models.length > 0 && page.visible.length === 0}
    <p class="admin-page-sub">{ui("No models match your search.")}</p>
  {/if}

  <ModelsTable {page} />
  <EditModelModal {page} />
  <ModelConfirm {page} />
</section>
{@render children?.()}
