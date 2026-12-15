<script lang="ts">
  // Fields start from the provider being edited; the form mounts each time the dialog opens.
  import { untrack } from "svelte";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import type { ProvidersState } from "../application/providers.svelte";
  import type { Provider } from "../domain/providers";

  let { page, provider }: { page: ProvidersState; provider: Provider } = $props();
  let name = $state(untrack(() => provider.name));
  let baseURL = $state(untrack(() => provider.base_url ?? ""));
  const t = locale.t;
  const ui = locale.ui;
</script>

<LocalizedForm class="admin-form admin-modal-form" onsubmit={(e) => { e.preventDefault(); void page.saveEdit(name, baseURL); }}>
  <label>
    {t("providers.form.name")} <span class="admin-required" aria-hidden="true">*</span>
    <input bind:value={name} required />
  </label>
  <label>
    {t("providers.form.baseUrl")}
    <input type="url" bind:value={baseURL} placeholder="https://..." />
  </label>
  <p class="admin-page-sub">{ui("The provider type cannot be changed after creation.")}</p>
  <div class="admin-modal-actions">
    <button type="button" class="admin-button admin-button-secondary" onclick={() => page.closeEdit()} disabled={page.savingEdit}>
      {t("common.cancel")}
    </button>
    <button class="admin-button" type="submit" disabled={page.savingEdit}>
      {page.savingEdit ? ui("Saving...") : ui("Save changes")}
    </button>
  </div>
</LocalizedForm>
