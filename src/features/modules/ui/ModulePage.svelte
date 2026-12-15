<script lang="ts">
  // Counterpart of P:pages/ModulePage.tsx: a placeholder for modules without their own page.
  import type { Snippet } from "svelte";
  import type { RouteSnapshot } from "sv-router";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import "../../../shared/ui/styles/admin.css";
  import { moduleFor } from "../domain/modules";

  let { route, children }: { route: RouteSnapshot; children?: Snippet } = $props();
  const module = $derived(moduleFor(String(route.params.slug ?? "")));
</script>

{#if !module}
  <section class="admin-page">
    <p>{locale.t("module.notFound")}</p>
  </section>
{:else}
  <section class="admin-page">
    <h1>{locale.ui(module.title)}</h1>
    <p class="admin-page-sub">{locale.ui(module.description)}</p>
    <div class="admin-empty">{locale.ui("This module is not available yet.")}</div>
  </section>
{/if}
{@render children?.()}
