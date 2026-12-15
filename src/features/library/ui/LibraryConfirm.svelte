<script lang="ts">
  // The publish/unpublish and delete confirmation of P:components/LibraryManager.tsx.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import ConfirmDialog from "../../../shared/ui/ConfirmDialog.svelte";
  import type { LibraryManagerState } from "../application/library.svelte";
  import type { LibraryCopy } from "../domain/library";

  let { lib, c }: { lib: LibraryManagerState; c: LibraryCopy } = $props();
  const ui = locale.ui;
  const t = locale.t;

  const confirm = $derived(lib.confirm);
  const publishing = $derived(confirm?.kind === "status" && confirm.item.status !== "published");
  const title = $derived(!confirm ? "" : confirm.kind === "delete" ? ui(c.deleteTitle) : publishing ? ui("Publish to users?") : ui("Unpublish from users?"));
  const message = $derived(!confirm ? "" : confirm.kind === "delete"
    ? ui(c.deleteMsg, { name: confirm.item.name })
    : publishing ? ui(c.publishMsg, { name: confirm.item.name }) : ui("{name} will be hidden from users right away.", { name: confirm.item.name }));
  const confirmLabel = $derived(!confirm ? "" : confirm.kind === "delete" ? t("common.delete") : publishing ? ui("Publish") : ui("Unpublish"));
</script>

<ConfirmDialog
  open={confirm !== null}
  danger={confirm?.kind === "delete" || (confirm?.kind === "status" && !publishing)}
  busy={lib.confirming}
  {title}
  {message}
  {confirmLabel}
  onConfirm={() => void lib.runConfirmed()}
  onCancel={lib.cancelConfirm}
/>
