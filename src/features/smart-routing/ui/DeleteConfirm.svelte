<script lang="ts">
  // The delete confirmation of P:pages/SmartRoutingPage.tsx for a tier, a class or a phrase.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import ConfirmDialog from "../../../shared/ui/ConfirmDialog.svelte";
  import type { SmartEditorsState } from "../application/smartEditors.svelte";

  let { ed }: { ed: SmartEditorsState } = $props();
  const ui = locale.ui;
  const t = $derived(ed.target);
  const title = $derived(t?.kind === "tier" ? ui("Delete this tier?") : t?.kind === "class" ? ui("Delete this class?") : ui("Delete this phrase?"));
  const message = $derived(t?.kind === "tier" ? ui("The tier {name} is removed together with its reference phrases and its model in every class.", { name: locale.label(t.item.name) })
    : t?.kind === "class" ? ui("Keys using {name} fall back to the default class.", { name: locale.label(t.item.name) })
    : t ? ui("This phrase no longer influences tier selection.") : "");
</script>

<ConfirmDialog open={t !== null} danger busy={ed.busy} {title} {message} confirmLabel={ui("Delete")} onConfirm={() => ed.confirmDelete()} onCancel={() => ed.ask(null)} />
