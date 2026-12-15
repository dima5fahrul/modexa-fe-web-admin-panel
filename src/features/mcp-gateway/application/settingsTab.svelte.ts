// State of P's SettingsTab over the page's mcp-settings resource. P reads the settings on every mount;
// once edited or saved the form no longer follows a background refetch.
import { locale } from "../../../shared/i18n/locale.svelte";
import { saveMcpSettings } from "../data/mcpRepository";
import type { MCPSettings } from "../domain/mcpGateway";
import { createMcpSettings, loadFailed, saveFailed } from "./mcpGateway.svelte";

type Report = (m: string | null) => void;

// P's num(): anything that does not parse becomes 0.
export const num = (v: string): number => Number.parseInt(v, 10) || 0;

export function createSettingsTab(onError: Report, onNotice: Report) {
  const res = createMcpSettings();
  let edited = $state<MCPSettings | null>(null);
  let busy = $state(false);
  // P shows "Loading..." until its own read on mount succeeds, and keeps it when that read fails.
  let fetched = $state(false);
  const form = $derived(edited ?? (fetched ? res.data?.settings ?? null : null));

  function set<K extends keyof MCPSettings>(k: K, v: MCPSettings[K]) { if (form) edited = { ...form, [k]: v }; }

  return {
    get form() { return form; },
    get platform() { return res.data?.platform_fields_editable ?? false; },
    get busy() { return busy; },
    set,
    toggleTransport(t: string) {
      if (!form) return;
      const ts = form.allowed_transports;
      set("allowed_transports", ts.includes(t) ? ts.filter((x) => x !== t) : [...ts, t]);
    },
    // Joins the request the resource started on mount (no duplicate GET).
    async mounted() {
      await res.reload({ joinInFlight: true });
      if (res.failure) onError(loadFailed(res.failure));
      else fetched = true;
    },
    async save() {
      if (!form) return;
      busy = true;
      onError(null);
      try {
        edited = (await saveMcpSettings(form)).settings;
        onNotice(locale.ui("MCP settings saved."));
      } catch (err) { onError(saveFailed(err)); } finally { busy = false; }
    },
  };
}
