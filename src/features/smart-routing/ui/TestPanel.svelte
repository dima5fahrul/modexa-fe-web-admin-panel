<script lang="ts">
  // "Try a prompt" of P:pages/SmartRoutingPage.tsx: which tier a prompt would get.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import type { SmartEditorsState } from "../application/smartEditors.svelte";
  import Req from "./Req.svelte";

  let { ed }: { ed: SmartEditorsState } = $props();
  const ui = locale.ui;
  // React keeps a controlled textarea's defaultValue (its text content) equal to the value.
  const syncDefault = (el: HTMLTextAreaElement) => { el.defaultValue = ed.sample; };
  const methodLabel = (m: string) => ui(m === "embedding" ? "Embedding" : m === "keyword" ? "Keyword heuristic" : "Fallback tier");
</script>

<LocalizedForm class="smart-panel smart-test" onsubmit={(e) => { e.preventDefault(); void ed.runTest(); }}>
  <div class="smart-head"><h2>{ui("Try a prompt")}</h2></div>
  <p class="smart-help">{ui("See which tier a prompt would get. Nothing is sent to any model.")}</p>
  <label class="admin-field"><Req text={ui("Sample prompt")} /><textarea required bind:value={ed.sample} {@attach syncDefault}></textarea></label>
  <div class="smart-actions"><button class="admin-button" type="submit">{ui("Check tier")}</button></div>
  {#if ed.result}
    {@const r = ed.result}
    <div class="smart-test-result" role="status"><strong>{locale.label(r.tier_name)}</strong> · {ui("method")}: {methodLabel(r.method)}{#if r.method === "embedding"}{" · "}{ui("confidence")}: {r.confidence.toFixed(2)}{/if} · {r.latency_ms} ms</div>
  {/if}
</LocalizedForm>
