<script lang="ts">
  // Route entry, counterpart of P:pages/SmartRoutingGate.tsx (named *Page for the layer rules; the
  // content is SmartRoutingView = P:pages/SmartRoutingPage.tsx). The route exists only while the gateway has the
  // Smart Routing module on (same flag that registers its API routes).
  import type { Snippet } from "svelte";
  import { navigate } from "../../../shared/routing/router";
  import SkeletonPage from "../../../shared/ui/SkeletonPage.svelte";
  import { createSmartGate } from "../application/smartGate.svelte";
  import SmartRoutingView from "./SmartRoutingView.svelte";

  let { children }: { children?: Snippet } = $props();
  const gate = createSmartGate();

  // P's <Navigate to="/" replace />.
  $effect(() => {
    if (!gate.loading && !gate.allowed) navigate("/", { replace: true });
  });
</script>

{#if gate.loading}<SkeletonPage kind="list" />{:else if gate.allowed}<SmartRoutingView />{/if}
{@render children?.()}
