<script lang="ts">
  // The add/edit class dialog of P:pages/SmartRoutingPage.tsx: one chat model per tier.
  import type { SmartOverview } from "../../../shared/domain/smart";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import Modal from "../../../shared/ui/Modal.svelte";
  import Select from "../../../shared/ui/Select.svelte";
  import type { SmartEditorsState } from "../application/smartEditors.svelte";
  import Req from "./Req.svelte";

  let { ed, data }: { ed: SmartEditorsState; data: SmartOverview } = $props();
  const ui = locale.ui;
  const modelOptions = $derived([
    { value: "", label: ui("Choose a model") },
    ...ed.chatModels.map((m) => ({ value: m.id, label: `${m.display_name || m.external_model_id} (${ed.providerName(m.provider_id)})` })),
  ]);
</script>

<Modal open={ed.classModal !== null} title={ed.classModal?.id ? ui("Edit class") : ui("Add class")} onClose={() => ed.closeClass()}>
  {#if ed.classModal}
    {@const m = ed.classModal}
    <LocalizedForm class="admin-form admin-modal-form smart-modal-form" onsubmit={(e) => { e.preventDefault(); void ed.saveClass(); }}>
      <label><Req text={ui("Name")} /><input required maxlength={40} bind:value={m.name} /></label>
      <label>{ui("Description")}<textarea maxlength={300} bind:value={m.description}></textarea></label>
      {#each data.tiers as t (t.id)}
        {#snippet pickLabel()}<Req text={`${locale.label(t.name)}: ${ui("Model")}`} />{/snippet}
        <Select label={pickLabel} required value={m.picks[t.id] ?? ""} onValueChange={(v) => { m.picks[t.id] = v; }} options={modelOptions} />
      {/each}
      <label class="admin-checkbox-label">
        <input type="checkbox" bind:checked={m.is_default} disabled={m.is_default && data.classes.find((c) => c.id === m.id)?.is_default} />{" "}
        {ui("Make this the default class")}
      </label>
      <div class="admin-modal-actions">
        <button type="button" class="admin-button admin-button-secondary" onclick={() => ed.closeClass()}>{ui("Cancel")}</button>
        <button class="admin-button" type="submit" disabled={ed.busy}>{ui("Save")}</button>
      </div>
    </LocalizedForm>
  {/if}
</Modal>
