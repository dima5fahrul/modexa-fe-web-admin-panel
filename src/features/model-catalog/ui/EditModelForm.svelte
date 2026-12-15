<script lang="ts">
  // Fields start from the model being edited; the form mounts each time the dialog opens.
  // Only changed values are sent: any price or context value sent is locked against provider sync.
  import { untrack } from "svelte";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import type { ModelCatalogState } from "../application/modelCatalog.svelte";
  import type { Model } from "../data/modelCatalogRepository";
  import { normalizeDecimalInput, parseContextWindow, parsePrice, type NumberError, type Parsed } from "../domain/modelCatalog";

  let { page, model }: { page: ModelCatalogState; model: Model } = $props();
  const ui = locale.ui;
  const plainNumber = (n: number | null) => (n == null ? "" : String(Number(n.toFixed(4))));

  let fName = $state(untrack(() => model.display_name));
  let fIn = $state(untrack(() => plainNumber(model.input_price_per_1m_tokens)));
  let fOut = $state(untrack(() => plainNumber(model.output_price_per_1m_tokens)));
  let fCtx = $state(untrack(() => (model.context_window == null ? "" : String(model.context_window))));
  let saving = $state(false);
  let formError = $state<string | null>(null);

  const numberErrors = $derived<Record<NumberError, string>>({
    invalid: ui("Enter a valid number, for example 0.15."),
    negative: ui("The value cannot be negative."),
    decimals: ui("Use at most 4 decimal places."),
    whole: ui("Enter a whole number greater than 0."),
    zero: ui("Enter a whole number greater than 0."),
  });
  const errOf = (p: Parsed) => (p.ok ? null : numberErrors[p.error]);
  const inParsed = $derived(parsePrice(fIn));
  const outParsed = $derived(parsePrice(fOut));
  const ctxParsed = $derived(parseContextWindow(fCtx));
  const nameEmpty = $derived(fName.trim() === "");

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    if (nameEmpty || !inParsed.ok || !outParsed.ok || !ctxParsed.ok) {
      formError = ui("Fix the highlighted fields before saving.");
      return;
    }
    const body: Record<string, string | number | null> = {};
    if (fName.trim() !== model.display_name) body.display_name = fName.trim();
    if (inParsed.value !== model.input_price_per_1m_tokens) body.input_price_per_1m_tokens = inParsed.value;
    if (outParsed.value !== model.output_price_per_1m_tokens) body.output_price_per_1m_tokens = outParsed.value;
    if (ctxParsed.value !== model.context_window) body.context_window = ctxParsed.value;
    saving = Object.keys(body).length > 0;
    formError = await page.saveEdit(body);
    // On success saveEdit closed the dialog and this form is gone; only a failure lands here.
    if (formError) saving = false;
  }
</script>

<LocalizedForm class="admin-form admin-modal-form" onsubmit={submit} novalidate>
  <label>
    {ui("Display name")}
    <input bind:value={fName} aria-invalid={nameEmpty} />
    {#if nameEmpty}<span class="admin-field-error" role="alert">{ui("Required field.")}</span>{/if}
  </label>
  <label>
    {ui("Input price per 1M tokens (USD)")}
    <input inputmode="decimal" bind:value={() => fIn, (v) => (fIn = normalizeDecimalInput(v))} aria-invalid={!inParsed.ok} placeholder="0.15" />
    {#if !inParsed.ok}<span class="admin-field-error" role="alert">{errOf(inParsed)}</span>{/if}
  </label>
  <label>
    {ui("Output price per 1M tokens (USD)")}
    <input inputmode="decimal" bind:value={() => fOut, (v) => (fOut = normalizeDecimalInput(v))} aria-invalid={!outParsed.ok} placeholder="0.60" />
    {#if !outParsed.ok}<span class="admin-field-error" role="alert">{errOf(outParsed)}</span>{/if}
  </label>
  <label>
    {ui("Context window (tokens)")}
    <input inputmode="numeric" bind:value={() => fCtx, (v) => (fCtx = v.replace(/[^0-9-]/g, ""))} aria-invalid={!ctxParsed.ok} placeholder="128000" />
    {#if !ctxParsed.ok}<span class="admin-field-error" role="alert">{errOf(ctxParsed)}</span>{/if}
  </label>
  <p class="admin-page-sub">{ui("Edited price and context window are kept when you sync. Leave a field empty to use the provider value again on the next sync.")}</p>
  {#if formError}<div class="admin-error" role="alert">{locale.feedback(formError)}</div>{/if}
  <div class="admin-modal-actions">
    <button type="button" class="admin-button admin-button-secondary" onclick={() => page.closeEdit()} disabled={saving}>{locale.t("common.cancel")}</button>
    <button class="admin-button" type="submit" disabled={saving}>{saving ? ui("Saving...") : ui("Save changes")}</button>
  </div>
</LocalizedForm>
