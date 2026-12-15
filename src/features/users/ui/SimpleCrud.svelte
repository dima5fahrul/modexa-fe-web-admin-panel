<script lang="ts" generics="T extends object">
  // Counterpart of P:lib/SimpleCrudPage.tsx: a list read from one path and a create form posting a
  // few string fields. Cells and row actions are snippets (P's render props).
  import type { Snippet } from "svelte";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import SkeletonLines from "../../../shared/ui/SkeletonLines.svelte";
  import SkeletonRegion from "../../../shared/ui/SkeletonRegion.svelte";
  import type { CrudColumn, CrudField, SimpleCrud } from "../application/simpleCrud.svelte";
  import "../../../shared/ui/styles/admin.css";

  let { title, description, crud, fields, columns, idKey = "id" as keyof T, rowActions, createLabel }: {
    title: string;
    description: string;
    crud: SimpleCrud<T>;
    fields: CrudField[];
    columns: CrudColumn<T>[];
    idKey?: keyof T;
    rowActions?: Snippet<[T, () => Promise<void>]>;
    createLabel?: string;
  } = $props();

  const ui = locale.ui;
</script>

<section class="admin-page">
  <h1>{title}</h1>
  <p class="admin-page-sub">{description}</p>
  {#if crud.error}<div class="admin-error" role="alert">{locale.feedback(crud.error)}</div>{/if}

  <LocalizedForm class="admin-form" onsubmit={(e) => { e.preventDefault(); void crud.submit(); }}>
    {#each fields as f (f.name)}
      <label>
        {f.label}
        <input
          type={f.type ?? "text"}
          name={f.name}
          value={crud.value(f.name)}
          placeholder={f.placeholder}
          required={f.required}
          oninput={(e) => crud.setValue(f.name, e.currentTarget.value)}
        />
      </label>
    {/each}
    <button class="admin-button" type="submit" disabled={crud.creating}>
      {crud.creating ? ui("Creating...") : createLabel ?? ui("Create")}
    </button>
  </LocalizedForm>

  <div class="admin-table-scroll"><table class="admin-table">
    <thead>
      <tr>
        {#each columns as c (c.label)}<th>{c.label}</th>{/each}
        {#if rowActions}<th><span class="sr-only">{ui("Actions")}</span></th>{/if}
      </tr>
    </thead>
    <tbody>
      {#if crud.rows.length === 0}
        <tr><td colspan={columns.length + (rowActions ? 1 : 0)} class="admin-empty">
          {#if crud.loading}
            <SkeletonRegion><SkeletonLines lines={4} widths={["100%", "90%", "100%", "75%"]} /></SkeletonRegion>
          {:else}{crud.error ? ui("Unavailable") : ui("No data yet.")}{/if}
        </td></tr>
      {/if}
      {#each crud.rows as row (String(row[idKey]))}
        <tr>
          {#each columns as c (c.label)}<td>{@render c.cell(row)}</td>{/each}
          {#if rowActions}<td>{@render rowActions(row, crud.reload)}</td>{/if}
        </tr>
      {/each}
    </tbody>
  </table></div>
</section>
