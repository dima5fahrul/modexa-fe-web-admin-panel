<script lang="ts">
  // The provider table of P:pages/ProvidersPage.tsx with its row actions.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import Icon from "../../../shared/ui/Icon.svelte";
  import SkeletonLines from "../../../shared/ui/SkeletonLines.svelte";
  import SkeletonRegion from "../../../shared/ui/SkeletonRegion.svelte";
  import type { ProvidersState } from "../application/providers.svelte";

  let { page }: { page: ProvidersState } = $props();
  const t = locale.t;
  const ui = locale.ui;
  const label = locale.label;
</script>

<div class="admin-table-scroll"><table class="admin-table">
  <thead>
    <tr>
      <th>{t("common.name")}</th>
      <th>{t("providers.form.type")}</th>
      <th>{t("common.status")}</th>
      <th>{t("providers.table.created")}</th>
      <th><span class="sr-only">{ui("Actions")}</span></th>
    </tr>
  </thead>
  <tbody>
    {#if !page.loaded && !page.error}<tr><td colspan={5}><SkeletonRegion><SkeletonLines lines={4} widths={["100%", "90%", "100%", "75%"]} /></SkeletonRegion></td></tr>{/if}
    {#each page.providers as p (p.id)}
      {@const active = p.status === "active"}
      {@const toggleLabel = active ? t("providers.action.disable") : t("providers.action.enable")}
      <tr>
        <td>{p.name}</td>
        <td>{label(p.type)}</td>
        <td><span class={`admin-badge ${active ? "admin-badge-active" : "admin-badge-disabled"}`}>{label(p.status)}</span>{#if active && p.online}<span class="admin-badge admin-badge-active admin-badge-gap">{ui("Online")}</span>{/if}</td>
        <td>{new Date(p.created_at).toLocaleString(locale.intlLocale)}</td>
        <td><div class="admin-icon-actions">
          <button type="button" class="admin-icon-button" onclick={() => page.copyKey(p)}
            aria-label={ui("Copy API key")} title={page.copiedId === p.id ? ui("API key copied.") : ui("Copy API key")}>
            <Icon name={page.copiedId === p.id ? "check" : "key"} size={16} />
          </button>
          <button type="button" class="admin-icon-button" onclick={() => page.openEdit(p)} aria-label={ui("Edit")} title={ui("Edit")}>
            <Icon name="edit" size={16} />
          </button>
          <button type="button" class={`admin-icon-button ${active ? "admin-icon-button-warn" : "admin-icon-button-ok"}`}
            onclick={() => page.ask("toggle", p)} aria-label={toggleLabel} title={toggleLabel}>
            <Icon name="power" size={16} />
          </button>
          <button type="button" class="admin-icon-button admin-icon-button-danger" onclick={() => page.ask("delete", p)}
            aria-label={t("common.delete")} title={t("common.delete")}>
            <Icon name="trash" size={16} />
          </button>
        </div></td>
      </tr>
    {/each}
  </tbody>
</table></div>
