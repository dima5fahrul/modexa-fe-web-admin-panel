<script lang="ts">
  // The reference phrases of P:pages/SmartRoutingPage.tsx: add form, tier filter, paged table.
  import type { SmartOverview } from "../../../shared/domain/smart";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import Pagination from "../../../shared/ui/Pagination.svelte";
  import Select from "../../../shared/ui/Select.svelte";
  import type { SmartEditorsState } from "../application/smartEditors.svelte";
  import type { SmartRoutingState } from "../application/smartRouting.svelte";
  import Req from "./Req.svelte";

  let { page, ed, data }: { page: SmartRoutingState; ed: SmartEditorsState; data: SmartOverview } = $props();
  const ui = locale.ui;
  const label = locale.label;

  const needsEmbedding = $derived(page.form?.embedding_source !== "keyword");
  const tierName = (id: string) => label(data.tiers.find((t) => t.id === id)?.name ?? "");
  const tierItems = $derived(data.tiers.map((t) => ({ value: t.id, label: label(t.name) })));
  const pickOptions = $derived([{ value: "", label: ui("Choose a tier") }, ...tierItems]);
  const filterOptions = $derived([{ value: "", label: ui("All tiers") }, ...tierItems]);
  const pg = $derived(ed.pager);
</script>

{#snippet tierLabel()}<Req text={ui("Tier")} />{/snippet}

<div class="smart-panel">
  <div class="smart-head"><h2>{ui("Reference phrases")}</h2><span class="smart-help">{ui("{count} phrases", { count: page.phrases.length })}</span></div>
  <p class="smart-help">{ui("Example prompts for each tier, in any language. A new prompt goes to the tier of the phrases it resembles most.")}</p>
  <LocalizedForm class="smart-add-row" onsubmit={(e) => { e.preventDefault(); void ed.addPhrase(); }}>
    <Select label={tierLabel} required value={ed.newPhrase.tier_id} onValueChange={(v) => { ed.newPhrase.tier_id = v; }} options={pickOptions} />
    <label><Req text={ui("Reference phrase")} /><input required maxlength={500} bind:value={ed.newPhrase.text} /></label>
    <button class="admin-button" type="submit">{ui("Add")}</button>
  </LocalizedForm>
  <div class="smart-filter">
    <Select label={ui("Filter by tier")} value={ed.tierFilter} onValueChange={(v) => { ed.tierFilter = v; }} options={filterOptions} />
  </div>
  <div class="admin-table-scroll"><table class="admin-table">
    <thead><tr><th>{ui("Reference phrase")}</th><th>{ui("Tier")}</th>{#if needsEmbedding}<th>{ui("Embedded")}</th>{/if}<th>{ui("Actions")}</th></tr></thead>
    <tbody>
      {#each pg.pageItems as p (p.id)}
        <tr>
          <td class="smart-cell-wrap">{p.phrase_text}</td>
          <td>{tierName(p.tier_id)}</td>
          {#if needsEmbedding}<td>{p.embedded ? ui("Yes") : ui("No")}</td>{/if}
          <td><button type="button" class="admin-button admin-button-danger" onclick={() => ed.ask({ kind: "phrase", item: p })}>{ui("Delete")}</button></td>
        </tr>
      {/each}
    </tbody>
  </table></div>
  <Pagination page={pg.page} pageSize={pg.pageSize} pageCount={pg.pageCount} total={pg.total} onPage={pg.setPage} onPageSize={pg.setPageSize} />
</div>
