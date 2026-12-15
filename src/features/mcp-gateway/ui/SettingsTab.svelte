<script lang="ts">
  // P's SettingsTab: session limits, allowed transports and the platform-only STDIO/network switches.
  import { onMount } from "svelte";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import { createSettingsTab, num } from "../application/settingsTab.svelte";
  import { splitList, type MCPSettings } from "../domain/mcpGateway";

  let { canManage, onError, onNotice }: { canManage: boolean; onError: (m: string | null) => void; onNotice: (m: string | null) => void } = $props();
  const tab = createSettingsTab((m) => onError(m), (m) => onNotice(m));
  const ui = locale.ui;
  onMount(() => { void tab.mounted(); });

  type NumKey = "tool_call_timeout_sec" | "max_concurrent_sessions" | "session_idle_ttl_sec" | "health_check_interval_sec";
  // P's inputs are React-controlled: after each keystroke React writes the state back into the DOM when
  // it differs (a number input left empty shows 0, the allowlist drops a trailing comma). Svelte only
  // writes `value` when the state changes, so these handlers write it back themselves.
  function setNum(k: NumKey, el: HTMLInputElement) {
    const n = num(el.value);
    tab.set(k, n);
    if ((n === 0 && el.value === "") || Number(el.value) !== n) el.value = String(n);
  }
  function setCommands(el: HTMLInputElement) {
    tab.set("stdio_allowed_commands", splitList(el.value));
    el.value = tab.form?.stdio_allowed_commands.join(", ") ?? "";
  }
  const numFields = $derived<{ k: NumKey; label: string; min: number; max: number; help: string }[]>([
    { k: "tool_call_timeout_sec", label: ui("Tool call timeout (seconds)"), min: 1, max: 300, help: ui("Applied to every connect, list and call.") },
    { k: "max_concurrent_sessions", label: ui("Max concurrent sessions"), min: 1, max: 10000, help: ui("Live sessions for this workspace.") },
    { k: "session_idle_ttl_sec", label: ui("Session idle timeout (seconds)"), min: 0, max: 86400, help: ui("0 keeps sessions open. Idle sessions reopen from the stored credential.") },
    { k: "health_check_interval_sec", label: ui("Health check interval (seconds)"), min: 0, max: 3600, help: ui("0 turns health checks off.") },
  ]);
  const flag = (k: keyof MCPSettings, el: HTMLInputElement) => tab.set(k, el.checked as never);
</script>

{#if !tab.form}
  <p>{ui("Loading...")}</p>
{:else}
  {@const s = tab.form}
  <LocalizedForm onsubmit={(e) => { e.preventDefault(); void tab.save(); }}>
    <fieldset class="admin-fieldset" disabled={!canManage}>
      <legend>{ui("Sessions and execution")}</legend>
      <div class="mcp-settings-grid">
        {#each numFields as f (f.k)}
          <label>{f.label}<input type="number" min={f.min} max={f.max} value={s[f.k]} oninput={(e) => setNum(f.k, e.currentTarget)} /><small>{f.help}</small></label>
        {/each}
      </div>
    </fieldset>
    <fieldset class="admin-fieldset" disabled={!canManage}>
      <legend>{ui("Allowed transports")}</legend>
      {#each ["http", "sse", "stdio"] as t (t)}
        <label class="admin-checkbox-label">
          <input type="checkbox" checked={s.allowed_transports.includes(t)} onchange={() => tab.toggleTransport(t)} />
          {t === "http" ? ui("Remote HTTP") : t.toUpperCase()}
        </label>
      {/each}
    </fieldset>
    <fieldset class="admin-fieldset" disabled={!tab.platform}>
      <legend>{ui("Platform security (platform admin only)")}</legend>
      <label class="admin-checkbox-label">
        <input type="checkbox" checked={s.stdio_enabled} onchange={(e) => flag("stdio_enabled", e.currentTarget)} />
        {ui("Enable STDIO servers")}
      </label>
      <p class="mcp-warn">{ui("STDIO starts a process on the gateway host, shared by all customers. Keep it off unless the host is isolated. Commands are limited to the allowlist and run without inherited environment variables.")}</p>
      <label>{ui("STDIO command allowlist (comma separated)")}
        <input value={s.stdio_allowed_commands.join(", ")} oninput={(e) => setCommands(e.currentTarget)} />
      </label>
      <label class="admin-checkbox-label">
        <input type="checkbox" checked={s.allow_private_network} onchange={(e) => flag("allow_private_network", e.currentTarget)} />
        {ui("Allow MCP servers on private and local networks")}
      </label>
      <p class="admin-help">{ui("Off by default so the gateway cannot be used to reach internal addresses.")}</p>
    </fieldset>
    {#if canManage}<button class="admin-button" type="submit" disabled={tab.busy}>{tab.busy ? ui("Saving...") : ui("Save settings")}</button>
    {:else}<p class="admin-help">{ui("You need MCP write access to change settings.")}</p>{/if}
  </LocalizedForm>
{/if}
