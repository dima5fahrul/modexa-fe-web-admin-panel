<script lang="ts">
  // The add/edit tier dialog of P:pages/SmartRoutingPage.tsx.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import LocalizedForm from "../../../shared/ui/LocalizedForm.svelte";
  import Modal from "../../../shared/ui/Modal.svelte";
  import type { SmartEditorsState } from "../application/smartEditors.svelte";
  import Req from "./Req.svelte";

  let { ed }: { ed: SmartEditorsState } = $props();
  const ui = locale.ui;
</script>

<Modal open={ed.tierModal !== null} title={ed.tierModal?.id ? ui("Edit tier") : ui("Add tier")} onClose={() => ed.closeTier()}>
  {#if ed.tierModal}
    {@const m = ed.tierModal}
    <LocalizedForm class="admin-form admin-modal-form" onsubmit={(e) => { e.preventDefault(); void ed.saveTier(); }}>
      <label><Req text={ui("Name")} /><input required maxlength={40} bind:value={m.name} /></label>
      <label><Req text={ui("Rank")} /><input type="number" required min={1} max={100} value={m.rank} oninput={(e) => { m.rank = e.currentTarget.value; }} /></label>
      <label>{ui("Description")}<textarea maxlength={300} bind:value={m.description}></textarea></label>
      <div class="admin-modal-actions">
        <button type="button" class="admin-button admin-button-secondary" onclick={() => ed.closeTier()}>{ui("Cancel")}</button>
        <button class="admin-button" type="submit" disabled={ed.busy}>{ui("Save")}</button>
      </div>
    </LocalizedForm>
  {/if}
</Modal>
