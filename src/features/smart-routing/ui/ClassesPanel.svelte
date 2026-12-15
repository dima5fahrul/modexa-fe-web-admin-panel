<script lang="ts">
  // The class cards of P:pages/SmartRoutingPage.tsx: one model per tier, default badge and actions.
  import type { SmartOverview } from "../../../shared/domain/smart";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import type { SmartEditorsState } from "../application/smartEditors.svelte";

  let { ed, data }: { ed: SmartEditorsState; data: SmartOverview } = $props();
  const ui = locale.ui;
  const label = locale.label;
</script>

<div class="smart-panel">
  <div class="smart-head">
    <h2>{ui("Classes")}</h2>
    <button type="button" class="admin-button" onclick={() => ed.openClass(null)} disabled={ed.chatModels.length === 0}>{ui("Add class")}</button>
  </div>
  <p class="smart-help">{ui("A class chooses one model for each tier. Users pick a class for their Smart key, or build their own from the models they can use.")}</p>
  {#if data.classes.length === 0}
    <p class="admin-help">{ui("No classes yet. Add active chat models in Model Catalog, then add a class.")}</p>
  {:else}
    <div class="smart-grid">
      {#each data.classes as c (c.id)}
        <article class="smart-card{c.is_default ? ' is-default' : ''}">
          <div class="smart-card-head">
            <strong>{label(c.name)}</strong>
            {#if c.is_default}<span class="smart-badge">{ui("Default")}</span>{/if}
          </div>
          {#if c.description}<p>{label(c.description)}</p>{/if}
          <ul class="smart-map">
            {#each data.tiers as t (t.id)}
              {@const e = c.entries.find((x) => x.tier_id === t.id)}
              <li>
                <span class="smart-tier">{label(t.name)}</span>
                {#if e}<span class="smart-model">{e.external_model_id}</span>{:else}<span class="smart-off">{ui("Not set")}</span>{/if}
                {#if e && !e.usable}<span class="smart-off">{ui("Model disabled")}</span>{/if}
              </li>
            {/each}
          </ul>
          <p>{ui("{count} active keys use this class", { count: c.keys_count })}</p>
          <div class="smart-card-actions">
            <button type="button" class="admin-button admin-button-secondary" onclick={() => ed.openClass(c)}>{ui("Edit")}</button>
            {#if !c.is_default}<button type="button" class="admin-button admin-button-secondary" onclick={() => ed.makeDefault(c)}>{ui("Make default")}</button>{/if}
            {#if !c.is_default}<button type="button" class="admin-button admin-button-danger" onclick={() => ed.ask({ kind: "class", item: c })}>{ui("Delete")}</button>{/if}
          </div>
        </article>
      {/each}
    </div>
  {/if}
</div>
