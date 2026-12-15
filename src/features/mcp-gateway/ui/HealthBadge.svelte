<script lang="ts">
  // P's healthBadge().
  import { locale } from "../../../shared/i18n/locale.svelte";
  import { healthKind } from "../domain/mcpGateway";

  let { health }: { health: string } = $props();
  const kind = $derived(healthKind(health));
</script>

{#if kind === "healthy"}<span class="admin-badge admin-badge-active">{locale.ui("Healthy")}</span>{:else if kind === "unhealthy"}<span class="admin-badge admin-badge-disabled">{locale.ui("Unhealthy")}</span>{:else}<span class="admin-badge">{locale.ui("Not checked")}</span>{/if}
