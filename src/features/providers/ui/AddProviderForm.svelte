<script lang="ts">
  // The add form of P:pages/ProvidersPage.tsx with its connection test.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import Select from "../../../shared/ui/Select.svelte";
  import { describeFailure, type AddProviderState } from "../application/addProvider.svelte";
  import { PROVIDER_TYPES } from "../domain/providers";

  let { form }: { form: AddProviderState } = $props();
  const t = locale.t;
  const ui = locale.ui;
  const typeOptions = $derived(PROVIDER_TYPES.map((pt) => ({ value: pt, label: locale.label(pt) })));
</script>

{#snippet req(text: string)}{text} <span class="admin-required" aria-hidden="true">*</span>{/snippet}
{#snippet typeLabel()}{@render req(t("providers.form.type"))}{/snippet}

<LocalizedForm class="admin-form" onsubmit={(e) => { e.preventDefault(); void form.create(); }}>
  <label>
    {@render req(t("providers.form.name"))}
    <input bind:value={form.name} required />
  </label>
  <Select label={typeLabel} required value={form.type} onValueChange={(value) => { form.type = value; }} options={typeOptions} />
  <label>
    {@render req(t("providers.form.baseUrl"))}
    <input type="url" bind:value={form.baseURL} placeholder="https://..." required />
  </label>
  <div class="admin-field-row">
    <label>
      {@render req(ui("API key"))}
      <input type="password" autocomplete="off" bind:value={form.apiKey} required />
    </label>
    <button type="button" class="admin-button admin-button-secondary" onclick={() => form.test()} disabled={form.testing || !form.baseURL || !form.apiKey}>
      {form.testing ? ui("Testing...") : ui("Test connection")}
    </button>
  </div>
  {#if form.testResult}
    <div class={form.testResult === "ok" ? "admin-success" : "admin-error"} role="status">
      {form.testResult === "ok" ? ui("Connection test passed.") : describeFailure(form.testResult)}
    </div>
  {/if}
  <button class="admin-button" type="submit" disabled={form.creating}>
    {form.creating ? ui("Adding...") : t("providers.form.submit")}
  </button>
</LocalizedForm>
