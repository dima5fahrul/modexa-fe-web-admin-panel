// State of P:pages/SettingsPage.tsx: the settings read on open, the edited form, save, and the
// error and saved lines (set and cleared at the same moments as the prototype).
import { codeOr } from "../../../shared/application/codeOr";
import { createApiResource } from "../../../shared/application/resource.svelte";
import { locale } from "../../../shared/i18n/locale.svelte";
import { saveSettings, SETTINGS_PATH } from "../data/settingsRepository";
import type { WorkspaceSettings } from "../domain/settings";

export function createSettings() {
  const res = createApiResource<WorkspaceSettings>(() => SETTINGS_PATH);
  // Once edited or saved, the form no longer follows a background refetch.
  let edited = $state<WorkspaceSettings | null>(null);
  const form = $derived(edited ?? res.data);
  let error = $state<string | null>(null);
  let saved = $state(false);
  let saving = $state(false);
  const loadError = $derived(res.failure ? codeOr(res.failure, () => locale.ui("Could not load data. Try again.")) : null);

  return {
    get form() { return form; },
    // Before the settings are on screen P shows its load error; afterwards only save errors.
    get error() { return form ? error : loadError; },
    get saved() { return saved; },
    get saving() { return saving; },
    patch(next: Partial<WorkspaceSettings>) { if (form) edited = { ...form, ...next }; },
    async save() {
      if (!form) return;
      error = null;
      saved = false;
      saving = true;
      try {
        edited = await saveSettings(form);
        saved = true;
      } catch (err) {
        error = codeOr(err, () => locale.ui("Could not save changes. Try again."));
      } finally {
        saving = false;
      }
    },
  };
}
