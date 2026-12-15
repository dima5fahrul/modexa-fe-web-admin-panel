// State of P's CatalogTab: the catalog (read again whenever the tab mounts), the debounced search,
// the transport and trust-level filters, and which entry the add modal is open for.
import { debounced } from "../../../shared/application/debounced.svelte";
import { filterCatalog, type CatalogEntry } from "../domain/mcpGateway";
import { createMcpCatalog, loadFailed } from "./mcpGateway.svelte";

export function createCatalogTab(onError: (m: string | null) => void) {
  const catalog = createMcpCatalog();
  // A remount over cached data shows P's loading state until its refetch settles.
  let refetching = $state(false);
  let q = $state("");
  const dq = debounced(() => q);
  let transport = $state("");
  let tier = $state("");
  let adding = $state<CatalogEntry | "custom" | null>(null);

  const items = $derived(catalog.data ?? []);
  const shown = $derived(filterCatalog(items, dq.value, transport, tier));

  return {
    get loading() { return catalog.loading || refetching; },
    get shown() { return shown; },
    get q() { return q; }, set q(v: string) { q = v; },
    get transport() { return transport; }, set transport(v: string) { transport = v; },
    get tier() { return tier; }, set tier(v: string) { tier = v; },
    get adding() { return adding; }, set adding(v: CatalogEntry | "custom" | null) { adding = v; },
    // P fetches the catalog on every mount. The first load is the page's (its failure is the page's
    // initial error); a remount over a settled resource refetches and reports a failure.
    async mounted() {
      if (catalog.loading) return;
      refetching = true;
      await catalog.reload();
      refetching = false;
      if (catalog.failure) onError(loadFailed(catalog.failure));
    },
  };
}
