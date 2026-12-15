<script lang="ts">
  // Confirmation for enabling, disabling or deleting a provider (P:pages/ProvidersPage.tsx).
  import { locale } from "../../../shared/i18n/locale.svelte";
  import ConfirmDialog from "../../../shared/ui/ConfirmDialog.svelte";
  import type { ProvidersState } from "../application/providers.svelte";

  let { page }: { page: ProvidersState } = $props();
  const ui = locale.ui;
  const t = locale.t;
  const c = $derived(page.confirm);
  const active = $derived(c?.provider.status === "active");
  const values = $derived({ name: c?.provider.name ?? "" });
</script>

<ConfirmDialog
  open={c !== null}
  danger={c?.kind === "delete" || active}
  busy={page.confirming}
  title={c?.kind === "delete" ? ui("Delete provider?") : active ? ui("Disable provider?") : ui("Enable provider?")}
  message={!c ? "" : c.kind === "delete"
    ? ui("Delete {name}? This action cannot be undone from the dashboard.", values)
    : active
      ? ui("{name} will stop receiving routed requests until it is enabled again.", values)
      : ui("{name} will be available for routing again.", values)}
  confirmLabel={!c ? "" : c.kind === "delete" ? t("common.delete") : active ? t("providers.action.disable") : t("providers.action.enable")}
  onConfirm={() => page.runConfirmed()}
  onCancel={() => page.cancelConfirm()}
/>
