<!-- Never visible: the toHome groups in routes.ts redirect to / in their beforeLoad hook. sv-router
     still needs a component on those keys, so this renders nothing but the rest of the tree. -->
<script lang="ts">
  import type { Snippet } from "svelte";

  let { children }: { children?: Snippet } = $props();
</script>

{@render children?.()}
