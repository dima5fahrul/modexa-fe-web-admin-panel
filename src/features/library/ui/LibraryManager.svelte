<script lang="ts">
  // P:components/LibraryManager.tsx (admin branch): the table of prompts or skills with search and paging.
  // LibraryPage mounts a fresh one per kind, like the prototype's two pages.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import Icon from "../../../shared/ui/Icon.svelte";
  import Pagination from "../../../shared/ui/Pagination.svelte";
  import SourceLine from "../../../shared/ui/SourceLine.svelte";
  import { createLibraryManager } from "../application/library.svelte";
  import { COPY, type LibraryKind } from "../domain/library";
  import LibraryConfirm from "./LibraryConfirm.svelte";
  import LibraryForm from "./LibraryForm.svelte";
  import LibraryHistory from "./LibraryHistory.svelte";
  import "../../../shared/ui/styles/admin.css";
  import "./library.css";

  let { kind }: { kind: LibraryKind } = $props();
  // svelte-ignore state_referenced_locally
  const lib = createLibraryManager(kind);
  const c = $derived(COPY[kind]);
  const ui = locale.ui;
  const t = locale.t;
  const pg = lib.pager;
</script>

<section class="admin-page">
  <h1>{ui(c.title)}</h1>
  <p class="admin-page-sub">{ui(c.subtitle)}</p>
  {#if lib.error}<div class="admin-error" role="alert">{locale.feedback(lib.error)}</div>{/if}

  <div class="library-toolbar">
    <input type="search" bind:value={lib.query} placeholder={ui(c.search)} aria-label={ui(c.search)} />
    <button type="button" class="admin-button" onclick={() => void lib.openForm(null)}>{ui(c.add)}</button>
  </div>

  <div class="admin-table-scroll"><table class="admin-table">
    <thead>
      <tr>
        <th>{t("common.name")}</th>
        <th>{ui("Scope")}</th>
        <th>{ui("Tags")}</th>
        <th>{ui("Version")}</th>
        <th>{ui("Published")}</th>
        <th>{ui("Updated")}</th>
        <th><span class="sr-only">{ui("Actions")}</span></th>
      </tr>
    </thead>
    <tbody>
      {#if lib.items === null}<tr><td colspan={7} class="admin-empty">{ui("Loading...")}</td></tr>{/if}
      {#if lib.items !== null && lib.items.length === 0}<tr><td colspan={7} class="admin-empty">{ui(c.empty)}</td></tr>{/if}
      {#if lib.items !== null && lib.items.length > 0 && lib.visible.length === 0}<tr><td colspan={7} class="admin-empty">{ui("No results match your search.")}</td></tr>{/if}
      {#each pg.pageItems as i (i.id)}
        <tr>
          <td>{i.name}{#if i.description}<span class="library-sub">{i.description}</span>{/if}<SourceLine item={i} /></td>
          <td>{lib.customerName(i.customer_id)}</td>
          <td><div class="library-tags">{#each i.tags as tag (tag)}<span class="library-tag">{tag}</span>{/each}</div></td>
          <td>v{i.current_version_number}</td>
          <td>
            <span class="admin-switch-wrap">
              <button type="button" role="switch" class="admin-switch" aria-checked={i.status === "published"}
                aria-label={ui("Published")} title={i.status === "published" ? ui("Unpublish") : ui("Publish")}
                onclick={() => lib.ask({ kind: "status", item: i })}></button>
            </span>
          </td>
          <td>{new Date(i.updated_at).toLocaleString(locale.intlLocale)}</td>
          <td><div class="admin-icon-actions">
            {#if kind === "prompts"}
              <button type="button" class="admin-icon-button" onclick={() => void lib.openHistory(i)} aria-label={ui("Version history")} title={ui("Version history")}>
                <Icon name="fileText" size={16} />
              </button>
            {/if}
            <button type="button" class="admin-icon-button" onclick={() => void lib.openForm(i)} aria-label={ui("Edit")} title={ui("Edit")}>
              <Icon name="edit" size={16} />
            </button>
            <button type="button" class="admin-icon-button admin-icon-button-danger" onclick={() => lib.ask({ kind: "delete", item: i })}
              aria-label={t("common.delete")} title={t("common.delete")}>
              <Icon name="trash" size={16} />
            </button>
          </div></td>
        </tr>
      {/each}
    </tbody>
  </table></div>
  <Pagination page={pg.page} pageSize={pg.pageSize} pageCount={pg.pageCount} total={pg.total} onPage={pg.setPage} onPageSize={pg.setPageSize} />

  <LibraryForm {lib} {c} />
  <LibraryConfirm {lib} {c} />
  <LibraryHistory {lib} />
</section>
