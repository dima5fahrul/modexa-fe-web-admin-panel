<script lang="ts">
  // The settings form of P:pages/SmartRoutingPage.tsx: embedding source, fallback tier, confidence,
  // session awareness, then save and re-index.
  import type { SmartOverview, SmartSettings } from "../../../shared/domain/smart";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import Select from "../../../shared/ui/Select.svelte";
  import type { SmartRoutingState } from "../application/smartRouting.svelte";
  import Req from "./Req.svelte";

  let { page, form, data }: { page: SmartRoutingState; form: SmartSettings; data: SmartOverview } = $props();
  const ui = locale.ui;

  const needsEmbedding = $derived(form.embedding_source !== "keyword");
  const sourceNote = $derived(form.embedding_source === "provider"
    ? ui("Uses a model of a provider you already connected, so nothing extra has to be installed.")
    : form.embedding_source === "ollama"
      ? ui("Needs an Ollama server reachable from the gateway.")
      : ui("No embedding model: tiers are guessed from the length, code and reasoning words of the prompt. Less accurate, but needs nothing."));
  const indexOk = $derived(data.index.embedded >= data.index.phrases && data.index.phrases > 0);
  const sourceOptions = $derived([
    { value: "provider", label: ui("Use a gateway provider (OpenAI-compatible /embeddings)") },
    { value: "ollama", label: ui("Ollama (self-hosted)") },
    { value: "keyword", label: ui("No embedding (keyword heuristic)") },
  ]);
  const providerOptions = $derived([
    { value: "", label: ui("Choose a provider") },
    ...page.providers.filter((p) => p.status === "active" && p.customer_id === null).map((p) => ({ value: p.id, label: p.name })),
  ]);
  const modelOptions = $derived([
    { value: "", label: ui("Choose a model") },
    ...page.providerModels.map((m) => ({ value: m.external_model_id, label: m.display_name || m.external_model_id })),
  ]);
  const tierOptions = $derived(data.tiers.map((t) => ({ value: t.id, label: locale.label(t.name) })));

  function setSource(v: string) {
    page.patch({
      embedding_source: v as SmartSettings["embedding_source"],
      embedding_provider_id: v === "provider" ? form.embedding_provider_id : null,
      embedding_model: v === form.embedding_source ? form.embedding_model : "",
    });
  }
</script>

{#snippet sourceLabel()}<Req text={ui("Embedding source")} />{/snippet}
{#snippet providerLabel()}<Req text={ui("Provider")} />{/snippet}
{#snippet modelLabel()}<Req text={ui("Embedding model")} />{/snippet}
{#snippet fallbackLabel()}<Req text={ui("Fallback tier")} />{/snippet}

<LocalizedForm class="smart-panel" onsubmit={(e) => { e.preventDefault(); void page.saveSettings(); }}>
  <div class="smart-head"><h2>{ui("Settings")}</h2></div>
  <div class="smart-settings-grid">
    <label class="smart-check smart-wide">
      <input type="checkbox" checked={form.enabled} onchange={(e) => page.patch({ enabled: e.currentTarget.checked })} />
      {ui("Enable Smart Routing")}
    </label>
    <div class="smart-wide">
      <Select label={sourceLabel} required value={form.embedding_source} onValueChange={setSource} options={sourceOptions} />
      <p class="smart-help">{sourceNote}</p>
    </div>
    {#if form.embedding_source === "provider"}
      <Select label={providerLabel} required value={form.embedding_provider_id ?? ""} onValueChange={(v) => page.patch({ embedding_provider_id: v || null, embedding_model: "" })} options={providerOptions} />
      <Select label={modelLabel} required value={form.embedding_model} onValueChange={(v) => page.patch({ embedding_model: v })} options={modelOptions} />
    {/if}
    {#if form.embedding_source === "ollama"}
      <label class="smart-wide"><Req text={ui("Embedding model (Ollama)")} />
        <input type="text" required value={form.embedding_model} oninput={(e) => page.patch({ embedding_model: e.currentTarget.value })} placeholder="nomic-embed-text" />
      </label>
    {/if}
    <div>
      <Select label={fallbackLabel} required value={form.fallback_tier_id ?? ""} onValueChange={(v) => page.patch({ fallback_tier_id: v || null })} options={tierOptions} />
      <p class="smart-help">{ui("Used when a prompt cannot be rated, or the match is below the minimum confidence.")}</p>
    </div>
    {#if needsEmbedding}
      <label><Req text={ui("Minimum confidence (0 to 1)")} />
        <input type="number" required min={0} max={1} step={0.05} value={form.min_confidence} oninput={(e) => page.patch({ min_confidence: Number(e.currentTarget.value) })} />
        <span class="smart-help">{ui("0 turns the check off. Around 0.3 to 0.4 suits most embedding models.")}</span>
      </label>
    {/if}
    <label class="smart-check smart-wide">
      <input type="checkbox" checked={form.session_aware} onchange={(e) => page.patch({ session_aware: e.currentTarget.checked })} />
      {ui("Session aware routing (keep the highest tier within a session, sent as X-Session-Id)")}
    </label>
    {#if form.session_aware}
      <label><Req text={ui("Session window (hours)")} />
        <input type="number" required min={1} value={form.session_aware_window_hours} oninput={(e) => page.patch({ session_aware_window_hours: Number(e.currentTarget.value) })} />
      </label>
    {/if}
  </div>
  <div class="smart-actions">
    <button class="admin-button" type="submit" disabled={page.saving}>{page.saving ? ui("Saving...") : ui("Save")}</button>
    {#if needsEmbedding}
      <button type="button" class="admin-button admin-button-secondary" onclick={() => page.reindex()} disabled={page.reindexing}>{page.reindexing ? ui("Running...") : ui("Re-index")}</button>
      <span class="smart-status {indexOk ? 'ok' : 'warn'}">{ui("Reference phrases embedded: {done} of {total}", { done: data.index.embedded, total: data.index.phrases })}</span>
    {/if}
  </div>
</LocalizedForm>
