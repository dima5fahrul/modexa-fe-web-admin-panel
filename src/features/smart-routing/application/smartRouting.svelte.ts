// State of P:pages/SmartRoutingPage.tsx: the four reads on open, the settings form, the page error
// and notice, save and re-index. reload() is the prototype's load() after an action.
import { codeOr } from "../../../shared/application/codeOr";
import { createApiResource, type ApiResource } from "../../../shared/application/resource.svelte";
import { locale } from "../../../shared/i18n/locale.svelte";
import { EMBED_LIKE, type SmartOverview, type SmartPhrase, type SmartSettings } from "../../../shared/domain/smart";
import {
  ADMIN_MODELS_PATH, OVERVIEW_PATH, PHRASES_PATH, PROVIDERS_PATH, reindex as postReindex, saveSettings as patchSettings,
  type CatalogModel, type Provider,
} from "../data/smartRoutingRepository";

export type Notice = { kind: "info" | "warn"; text: string };

// Read (a gateway null list counts), or failed after an earlier read: P keeps the last data.
const settled = (r: ApiResource<unknown>) => !r.loading && (r.failure === null || r.data !== null);

export function createSmartRouting() {
  const overview = createApiResource<SmartOverview>(() => OVERVIEW_PATH);
  const providersRes = createApiResource<Provider[] | null>(() => PROVIDERS_PATH);
  const modelsRes = createApiResource<CatalogModel[] | null>(() => ADMIN_MODELS_PATH);
  const phrasesRes = createApiResource<SmartPhrase[] | null>(() => PHRASES_PATH);
  const all = [overview, providersRes, modelsRes, phrasesRes];

  // P shows the page only once every read succeeded together.
  const data = $derived(all.every(settled) ? overview.data : null);
  const providers = $derived(data ? providersRes.data ?? [] : []);
  const models = $derived(data ? modelsRes.data ?? [] : []);
  const phrases = $derived(data ? phrasesRes.data ?? [] : []);
  const failure = $derived(all.find((r) => r.failure !== null)?.failure ?? null);
  const loadError = $derived(failure ? codeOr(failure, () => locale.ui("Could not load data. Try again.")) : null);

  // P keeps the settings of its first load (setForm(prev => prev ?? o.settings)) until a save.
  let edited = $state<SmartSettings | null>(null);
  const form = $derived(edited ?? data?.settings ?? null);

  // As P's single `error`: the initial load's error until an action sets or clears it.
  let error = $state<string | null>(null);
  let initialLoad = $state(true);
  let notice = $state<Notice | null>(null);
  let saving = $state(false);
  let reindexing = $state(false);

  const providerModels = $derived.by(() => {
    if (!form?.embedding_provider_id) return [];
    const list = models.filter((m) => m.provider_id === form.embedding_provider_id && m.status === "active");
    const embed = list.filter((m) => EMBED_LIKE.test(m.external_model_id));
    return embed.length > 0 ? embed : list;
  });

  function setError(v: string | null) {
    initialLoad = false;
    error = v;
  }
  const fail = (err: unknown) => setError(codeOr(err, () => locale.ui("Could not save changes. Try again.")));
  async function reload() {
    if (edited === null && overview.data) edited = overview.data.settings;
    await Promise.all(all.map((r) => r.reload()));
    setError(all.some((r) => r.failure !== null) ? loadError : null);
  }

  return {
    get data() { return data; },
    get providers() { return providers; },
    get models() { return models; },
    get phrases() { return phrases; },
    get form() { return form; },
    get providerModels() { return providerModels; },
    get error() { return initialLoad ? loadError : error; },
    get notice() { return notice; },
    get saving() { return saving; },
    get reindexing() { return reindexing; },
    setError,
    setNotice(v: Notice | null) { notice = v; },
    fail,
    reload,
    patch(next: Partial<SmartSettings>) { if (form) edited = { ...form, ...next }; },
    async saveSettings() {
      if (!form) return;
      saving = true;
      setError(null);
      notice = null;
      try {
        const res = await patchSettings(form);
        edited = res.settings;
        if (res.reindex.error) notice = { kind: "warn", text: locale.ui("Saved, but the reference phrases could not be embedded yet. Requests use the fallback tier until this works. Check the provider and its API key, then press Re-index.") };
        else if (res.reindex.ran) notice = { kind: "info", text: locale.ui("Saved. {count} reference phrases were embedded.", { count: res.reindex.count }) };
        else notice = { kind: "info", text: locale.ui("Configuration saved.") };
        await reload();
      } catch (err) { fail(err); } finally { saving = false; }
    },
    async reindex() {
      reindexing = true;
      setError(null);
      notice = null;
      try {
        const res = await postReindex();
        notice = { kind: "info", text: locale.ui("Re-indexed {count} reference phrases.", { count: res.count }) };
        await reload();
      } catch (err) { fail(err); } finally { reindexing = false; }
    },
  };
}

export type SmartRoutingState = ReturnType<typeof createSmartRouting>;
