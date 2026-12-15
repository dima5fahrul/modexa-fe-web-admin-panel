<script lang="ts">
  // The edit dialog of P:pages/ProvidersPage.tsx: name and Base URL (the type is fixed).
  import { locale } from "../../../shared/i18n/locale.svelte";
  import Modal from "../../../shared/ui/Modal.svelte";
  import type { ProvidersState } from "../application/providers.svelte";
  import EditProviderForm from "./EditProviderForm.svelte";

  let { page }: { page: ProvidersState } = $props();
</script>

<Modal open={page.editing !== null} title={locale.ui("Edit provider")} onClose={() => page.closeEdit()}>
  {#if page.editing}<EditProviderForm {page} provider={page.editing} />{/if}
</Modal>
