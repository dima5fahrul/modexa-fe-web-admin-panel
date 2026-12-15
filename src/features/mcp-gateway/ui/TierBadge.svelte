<script lang="ts">
  // P's TierBadge: "official" or anything else (community).
  import { locale } from "../../../shared/i18n/locale.svelte";

  let { tier }: { tier: string } = $props();
</script>

{#if tier === "official"}<span class="admin-badge admin-badge-active">{locale.ui("Official")}</span>{:else}<span class="admin-badge mcp-badge-warn">{locale.ui("Community")}</span>{/if}
