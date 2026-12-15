<script lang="ts">
  // The add/edit modal of P:components/LibraryManager.tsx.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import Modal from "../../../shared/ui/Modal.svelte";
  import Select from "../../../shared/ui/Select.svelte";
  import type { LibraryManagerState } from "../application/library.svelte";
  import type { LibraryCopy } from "../domain/library";

  let { lib, c }: { lib: LibraryManagerState; c: LibraryCopy } = $props();
  const ui = locale.ui;
  const t = locale.t;

  const scopeOptions = $derived([
    { value: "platform", label: ui("Platform (all customers)") },
    ...lib.customers.map((cu) => ({ value: cu.id, label: cu.name })),
  ]);
</script>

{#snippet req(text: string)}{text} <span class="admin-required" aria-hidden="true">*</span>{/snippet}

<Modal open={lib.form !== null} title={lib.form?.item ? ui(c.editTitle) : ui(c.addTitle)} onClose={lib.closeForm}>
  <LocalizedForm class="admin-form admin-modal-form library-modal-wide" onsubmit={(e) => { e.preventDefault(); void lib.save(); }}>
    <label>
      {@render req(t("common.name"))}
      <input bind:value={lib.name} maxlength={120} required />
    </label>
    <label>
      {ui("Description")}
      <input bind:value={lib.description} maxlength={500} />
    </label>
    <label>
      {ui("Tags")}
      <input bind:value={lib.tags} placeholder="writing, support" />
      <span class="library-hint">{ui("Separate tags with commas.")}</span>
    </label>
    {#if !lib.form?.item}
      <Select label={ui("Scope")} value={lib.scope} onValueChange={(v) => (lib.scope = v)} options={scopeOptions} />
    {/if}
    <label>
      {@render req(ui(c.content))}
      <textarea class="library-content" bind:value={lib.content} placeholder={c.placeholder} required></textarea>
      <span class="library-hint">{ui(c.hint)}</span>
    </label>
    {#if lib.form?.item && lib.content !== lib.original}<p class="admin-page-sub">{ui("Saving creates a new version. Earlier versions are kept.")}</p>{/if}
    <div class="admin-switch-wrap">
      <button type="button" role="switch" class="admin-switch" aria-checked={lib.publish} aria-labelledby="library-publish-label" onclick={() => (lib.publish = !lib.publish)}></button>
      <span id="library-publish-label">{ui("Publish to users")}</span>
    </div>
    {#if lib.formError}<div class="admin-error" role="alert">{locale.feedback(lib.formError)}</div>{/if}
    <div class="admin-modal-actions">
      <button type="button" class="admin-button admin-button-secondary" onclick={lib.closeForm} disabled={lib.saving}>{t("common.cancel")}</button>
      <button class="admin-button" type="submit" disabled={lib.saving}>{lib.saving ? ui("Saving...") : ui("Save changes")}</button>
    </div>
  </LocalizedForm>
</Modal>
