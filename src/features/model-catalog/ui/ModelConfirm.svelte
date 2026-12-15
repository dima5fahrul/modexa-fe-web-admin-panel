<script lang="ts">
  // Confirmation for enabling or disabling a model (P:pages/ModelCatalogPage.tsx).
  import { locale } from "../../../shared/i18n/locale.svelte";
  import ConfirmDialog from "../../../shared/ui/ConfirmDialog.svelte";
  import type { ModelCatalogState } from "../application/modelCatalog.svelte";

  let { page }: { page: ModelCatalogState } = $props();
  const ui = locale.ui;
  const m = $derived(page.toggling);
  const active = $derived(m?.status === "active");
</script>

<ConfirmDialog
  open={m !== null}
  title={active ? ui("Disable this model?") : ui("Enable this model?")}
  message={!m ? "" : active
    ? ui("{name} will stop receiving new requests. Routing rules that point to it will not use it.", { name: m.display_name })
    : ui("{name} will be available for new requests again.", { name: m.display_name })}
  confirmLabel={active ? ui("Disable") : ui("Enable")}
  danger={active}
  busy={page.togglingBusy}
  onConfirm={() => page.confirmToggle()}
  onCancel={() => page.cancelToggle()}
/>
