<script lang="ts">
  // The model table of P:pages/ModelCatalogPage.tsx: sortable name, status switch, edit, paging.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import Pagination from "../../../shared/ui/Pagination.svelte";
  import SkeletonLines from "../../../shared/ui/SkeletonLines.svelte";
  import SkeletonRegion from "../../../shared/ui/SkeletonRegion.svelte";
  import type { ModelCatalogState } from "../application/modelCatalog.svelte";

  let { page }: { page: ModelCatalogState } = $props();
  const ui = locale.ui;
  const pg = $derived(page.pager);
  const asc = $derived(page.sortDir === "asc");

  // USD per 1M tokens, up to 4 decimals (the column precision), "-" when the provider gave none.
  const price = (n: number | null) => (n == null ? "-" : `$${n.toLocaleString(locale.intlLocale, { maximumFractionDigits: 4 })}`);
</script>

<div class="admin-table-scroll"><table class="admin-table">
  <thead>
    <tr>
      <th aria-sort={asc ? "ascending" : "descending"}>
        <button type="button" class="admin-sort-button" onclick={() => page.toggleSort()} title={asc ? ui("Sort Z-A") : ui("Sort A-Z")}>
          {ui("Model")} <span aria-hidden="true">{asc ? "A-Z \u2191" : "Z-A \u2193"}</span>
          <span class="sr-only">{asc ? ui("Sorted A-Z, activate to sort Z-A") : ui("Sorted Z-A, activate to sort A-Z")}</span>
        </button>
      </th>
      <th>{ui("Provider")}</th>
      <th>{ui("Context window")}</th>
      <th title={ui("Input / output per 1M tokens (USD)")}>{ui("Price/M Tokens")}</th>
      <th>{ui("Status")}</th>
      <th><span class="sr-only">{ui("Actions")}</span></th>
    </tr>
  </thead>
  <tbody>
    {#if !page.loaded && !page.error}<tr><td colspan={6}><SkeletonRegion><SkeletonLines lines={6} widths={["100%", "92%", "100%", "85%", "100%", "70%"]} /></SkeletonRegion></td></tr>{/if}
    {#each pg.pageItems as m (m.id)}
      {@const active = m.status === "active"}
      <tr>
        <td>{m.display_name} <span style="color: var(--text-muted);">({m.external_model_id})</span></td>
        <td>{page.providerName(m.provider_id)}</td>
        <td>{m.context_window == null ? "-" : m.context_window.toLocaleString(locale.intlLocale)}</td>
        <td>{price(m.input_price_per_1m_tokens)} / {price(m.output_price_per_1m_tokens)}</td>
        <td>
          <span class="admin-switch-wrap">
            <button type="button" role="switch" aria-checked={active} aria-label={ui("Status of model {name}", { name: m.display_name })}
              class="admin-switch" onclick={() => page.askToggle(m)}></button>
            <span class={`admin-badge ${active ? "admin-badge-active" : "admin-badge-disabled"}`}>{locale.label(m.status)}</span>
          </span>
        </td>
        <td><button class="admin-button admin-button-secondary" onclick={() => page.openEdit(m)}>{ui("Edit")}</button></td>
      </tr>
    {/each}
  </tbody>
</table></div>
<Pagination page={pg.page} pageSize={pg.pageSize} pageCount={pg.pageCount} total={pg.total} onPage={pg.setPage} onPageSize={pg.setPageSize} />
