<script lang="ts">
  // Shown when the backend refused to add the provider (its connection test failed).
  import { locale } from "../../../shared/i18n/locale.svelte";
  import Modal from "../../../shared/ui/Modal.svelte";
  import { describeFailure, type AddProviderState } from "../application/addProvider.svelte";

  let { form }: { form: AddProviderState } = $props();
  // React's autoFocus focuses on mount without rendering an `autofocus` attribute.
  const focusOnMount = (el: HTMLElement) => { el.focus(); };
</script>

<Modal open={form.failure !== null} title={locale.ui("Provider was not added")} onClose={() => form.closeFailure()}>
  <p class="admin-modal-message">{form.failure && describeFailure(form.failure)}</p>
  <div class="admin-modal-actions">
    <button type="button" class="admin-button" onclick={() => form.closeFailure()} {@attach focusOnMount}>{locale.ui("Close")}</button>
  </div>
</Modal>
