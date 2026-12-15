<script lang="ts">
  // The edit dialog of P:pages/ModelCatalogPage.tsx: display name, prices and context window.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import Modal from "../../../shared/ui/Modal.svelte";
  import type { ModelCatalogState } from "../application/modelCatalog.svelte";
  import EditModelForm from "./EditModelForm.svelte";

  let { page }: { page: ModelCatalogState } = $props();
</script>

<Modal open={page.editing !== null} title={locale.ui("Edit model")} onClose={() => page.closeEdit()}>
  {#if page.editing}<EditModelForm {page} model={page.editing} />{/if}
</Modal>
