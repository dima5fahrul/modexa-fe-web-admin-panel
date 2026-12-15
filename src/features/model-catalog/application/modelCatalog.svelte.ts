// State of the model catalog (P:pages/ModelCatalogPage.tsx): providers and models read on open, the
// sync, the status toggle, the edit dialog, search, sort and client paging. Mutations go through the
// repository, whose apiClient marks the cache stale; both lists are then reloaded like load().
import { debounced } from "../../../shared/application/debounced.svelte";
import { createListPager } from "../../../shared/application/listPager.svelte";
import { createApiResource } from "../../../shared/application/resource.svelte";
import { ApiError } from "../../../shared/data/apiClient";
import { locale } from "../../../shared/i18n/locale.svelte";
import {
  ADMIN_MODELS_PATH, PROVIDERS_PATH, syncModels, updateModel,
  type CatalogProvider, type Model, type SyncResult,
} from "../data/modelCatalogRepository";
import { filterModels, sortByName } from "../domain/modelCatalog";

// An ApiError's code (shown through feedback()), or the given sentence.
const codeOr = (err: unknown, fallback: () => string): string => (err instanceof ApiError ? err.code : fallback());

export function createModelCatalog() {
  const providerList = createApiResource<CatalogProvider[] | null>(() => PROVIDERS_PATH);
  const modelList = createApiResource<Model[] | null>(() => ADMIN_MODELS_PATH);
  // P has one `error`: load() sets it on failure (a successful load never clears it) and only
  // sync/toggle clear it (setError(null)) when they start. Until the first setError the error of the
  // initial load (run by the resources) is shown straight from them.
  let error = $state<string | null>(null);
  let initialLoad = $state(true);
  let syncResult = $state<SyncResult | null>(null);
  let syncing = $state(false);
  let query = $state("");
  const search = debounced(() => query);
  let sortDir = $state<"asc" | "desc">("asc");
  let editing = $state<Model | null>(null);
  let toggling = $state<Model | null>(null);
  let togglingBusy = $state(false);

  const providers = $derived(providerList.data ?? []);
  const models = $derived(modelList.data ?? []);
  const loadFailure = $derived(providerList.failure ?? modelList.failure);
  const loadError = $derived(loadFailure ? codeOr(loadFailure, () => locale.ui("Could not load data. Try again.")) : null);
  const loaded = $derived(!providerList.loading && !modelList.loading);
  const providerName = (id: string) => providers.find((p) => p.id === id)?.name ?? id;
  const visible = $derived(sortByName(filterModels(models, search.value, providerName), sortDir));
  const pager = createListPager(() => visible, () => `${search.value}|${sortDir}`, 20);

  function setError(v: string | null) {
    initialLoad = false;
    error = v;
  }
  // P's load(): sets the error on failure, leaves it as is on success.
  async function reload() {
    if (initialLoad) setError(loadError);
    await Promise.all([providerList.reload(), modelList.reload()]);
    if (loadError) setError(loadError);
  }

  return {
    get providers() { return providers; },
    get models() { return models; },
    get visible() { return visible; },
    get loaded() { return loaded; },
    get error() { return initialLoad ? loadError : error; },
    get syncResult() { return syncResult; },
    get syncing() { return syncing; },
    get query() { return query; },
    set query(v: string) { query = v; },
    get sortDir() { return sortDir; },
    get editing() { return editing; },
    get toggling() { return toggling; },
    get togglingBusy() { return togglingBusy; },
    pager,
    providerName,
    toggleSort() { sortDir = sortDir === "asc" ? "desc" : "asc"; },
    async sync() {
      setError(null);
      syncing = true;
      try {
        syncResult = await syncModels();
        await reload();
      } catch (err) {
        setError(codeOr(err, () => locale.ui("Sync failed. Try again.")));
      } finally {
        syncing = false;
      }
    },
    askToggle(m: Model) { toggling = m; },
    cancelToggle() { toggling = null; },
    async confirmToggle() {
      if (!toggling) return;
      const target = toggling;
      setError(null);
      togglingBusy = true;
      try {
        await updateModel(target.id, { status: target.status === "active" ? "disabled" : "active" });
        toggling = null;
        await reload();
      } catch (err) {
        toggling = null;
        setError(codeOr(err, () => locale.ui("Could not save changes. Try again.")));
      } finally {
        togglingBusy = false;
      }
    },
    openEdit(m: Model) { editing = m; },
    closeEdit() { editing = null; },
    // Saves the changed fields (body built by the form); an empty body just closes, as in the prototype.
    async saveEdit(body: Record<string, unknown>): Promise<string | null> {
      if (!editing) return null;
      if (Object.keys(body).length === 0) { editing = null; return null; }
      try {
        await updateModel(editing.id, body);
        editing = null;
        await reload();
        return null;
      } catch (err) {
        return codeOr(err, () => locale.ui("Could not save changes. Try again."));
      }
    },
  };
}

export type ModelCatalogState = ReturnType<typeof createModelCatalog>;
