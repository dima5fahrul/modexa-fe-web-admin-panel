<script lang="ts">
  // Counterpart of P:pages/SettingsPage.tsx: workspace name, time zone, date format and theme preference.
  import type { Snippet } from "svelte";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import Select from "../../../shared/ui/Select.svelte";
  import { createSettings } from "../application/settings.svelte";
  import type { ThemePreference } from "../domain/settings";
  import "../../../shared/ui/styles/admin.css";

  let { children }: { children?: Snippet } = $props();
  const page = createSettings();
  const ui = locale.ui;
  const themeOptions = $derived([
    { value: "system", label: ui("System theme") },
    { value: "light", label: ui("Light") },
    { value: "dark", label: ui("Dark") },
  ]);
</script>

<section class="admin-page">
  <h1>{ui("Settings")}</h1>
  {#if !page.form}
    {#if page.error}<div class="admin-error" role="alert">{locale.feedback(page.error)}</div>{:else}<p class="admin-page-sub">{ui("Manage workspace preferences.")}</p>{/if}
  {:else}
    {@const form = page.form}
    <p class="admin-page-sub">{ui("Manage workspace preferences.")}</p>
    {#if page.error}<div class="admin-error" role="alert">{locale.feedback(page.error)}</div>{/if}
    {#if page.saved}<div class="admin-success" role="status">{ui("Settings saved.")}</div>{/if}

    <LocalizedForm class="admin-form" onsubmit={(e) => { e.preventDefault(); void page.save(); }}>
      <label> {ui("Workspace name")} <input value={form.workspace_name} oninput={(e) => page.patch({ workspace_name: e.currentTarget.value })} /></label>
      <label> {ui("Time zone")} <input value={form.timezone} oninput={(e) => page.patch({ timezone: e.currentTarget.value })} placeholder={ui("Example: Asia/Jakarta")} /></label>
      <label> {ui("Date format")} <input value={form.date_format} oninput={(e) => page.patch({ date_format: e.currentTarget.value })} /></label>
      <Select label={ui("Theme preference")} value={form.theme_preference} onValueChange={(v) => page.patch({ theme_preference: v as ThemePreference })} options={themeOptions} />
      <button class="admin-button" type="submit" disabled={page.saving}>
        {page.saving ? ui("Saving...") : ui("Save")}
      </button>
    </LocalizedForm>
  {/if}
</section>
{@render children?.()}
