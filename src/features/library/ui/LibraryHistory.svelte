<script lang="ts">
  // The version history modal of P:components/LibraryManager.tsx (prompts only).
  import { locale } from "../../../shared/i18n/locale.svelte";
  import Modal from "../../../shared/ui/Modal.svelte";
  import type { LibraryManagerState } from "../application/library.svelte";

  let { lib }: { lib: LibraryManagerState } = $props();
  const ui = locale.ui;
  // React's autoFocus focuses on mount without rendering an `autofocus` attribute.
  const focusOnMount = (el: HTMLElement) => { el.focus(); };
</script>

<Modal open={lib.history !== null} title={lib.history ? `${ui("Version history")}: ${lib.history.item.name}` : ""} onClose={lib.closeHistory}>
  <div class="library-modal-wide">
    {#each lib.history?.versions ?? [] as v (v.id)}
      <div class="admin-subpanel">
        <strong>v{v.version_number}</strong> <span class="library-sub">{new Date(v.created_at).toLocaleString(locale.intlLocale)}</span>
        <pre class="library-pre">{v.content}</pre>
      </div>
    {/each}
    <div class="admin-modal-actions">
      <button type="button" class="admin-button" onclick={lib.closeHistory} {@attach focusOnMount}>{ui("Close")}</button>
    </div>
  </div>
</Modal>
