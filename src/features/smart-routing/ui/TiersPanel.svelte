<script lang="ts">
  // The tiers table of P:pages/SmartRoutingPage.tsx.
  import type { SmartOverview } from "../../../shared/domain/smart";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import type { SmartEditorsState } from "../application/smartEditors.svelte";

  let { ed, data }: { ed: SmartEditorsState; data: SmartOverview } = $props();
  const ui = locale.ui;
</script>

<div class="smart-panel">
  <div class="smart-head">
    <h2>{ui("Tiers")}</h2>
    <button type="button" class="admin-button" onclick={() => ed.openTier(null)}>{ui("Add tier")}</button>
  </div>
  <p class="smart-help">{ui("From the easiest to the hardest. At least three tiers are needed. The rank sets the order.")}</p>
  <div class="admin-table-scroll"><table class="admin-table">
    <thead><tr><th>{ui("Rank")}</th><th>{ui("Name")}</th><th>{ui("Description")}</th><th>{ui("Reference phrases")}</th><th>{ui("Actions")}</th></tr></thead>
    <tbody>
      {#each data.tiers as t (t.id)}
        <tr>
          <td>{t.rank}</td>
          <td class="smart-nowrap">{locale.label(t.name)}</td>
          <td class="smart-cell-wrap">{locale.label(t.description)}</td>
          <td>{t.phrase_count}</td>
          <td>
            <div class="smart-row-actions">
              <button type="button" class="admin-button admin-button-secondary" onclick={() => ed.openTier(t)}>{ui("Edit")}</button>
              <button type="button" class="admin-button admin-button-danger" onclick={() => ed.ask({ kind: "tier", item: t })}>{ui("Delete")}</button>
            </div>
          </td>
        </tr>
      {/each}
    </tbody>
  </table></div>
</div>
