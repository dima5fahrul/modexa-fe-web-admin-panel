// State of the model providers list (P:pages/ProvidersPage.tsx): the list read on open, row actions
// (copy key, enable/disable, delete, edit) and the page error. Mutations go through the repository,
// whose apiClient marks the cache stale; the list is then reloaded like the prototype's load().
import { createApiResource } from "../../../shared/application/resource.svelte";
import { codeOr } from "../../../shared/application/codeOr";
import { locale } from "../../../shared/i18n/locale.svelte";
import { deleteProvider, fetchApiKey, PROVIDERS_PATH, updateProvider } from "../data/providersRepository";
import { editBody, type Provider } from "../domain/providers";

export type Confirm = { kind: "toggle" | "delete"; provider: Provider };

// An ApiError's code (shown through feedback()), or the generic sentence.
const errorCode = (err: unknown): string => codeOr(err, () => locale.t("common.error.generic"));

export function createProviders() {
  const list = createApiResource<Provider[] | null>(() => PROVIDERS_PATH);
  let actionError = $state<string | null>(null);
  let confirm = $state<Confirm | null>(null);
  let confirming = $state(false);
  let editing = $state<Provider | null>(null);
  let savingEdit = $state(false);
  let copiedId = $state<string | null>(null);

  // A failed load shows its code until an action clears or replaces it, as in the prototype.
  let loadErrorCleared = $state(false);
  const loadError = $derived(list.failure && !loadErrorCleared ? errorCode(list.failure) : null);
  const error = $derived(actionError ?? loadError);

  function clearError() {
    actionError = null;
    loadErrorCleared = true;
  }

  async function act(run: () => Promise<unknown>): Promise<boolean> {
    clearError();
    try {
      await run();
      loadErrorCleared = false;
      await list.reload();
      return true;
    } catch (err) {
      actionError = errorCode(err);
      return false;
    }
  }

  return {
    get providers() { return list.data ?? []; },
    get loaded() { return !list.loading; },
    get error() { return error; },
    get confirm() { return confirm; },
    get confirming() { return confirming; },
    get editing() { return editing; },
    get savingEdit() { return savingEdit; },
    get copiedId() { return copiedId; },
    clearError,
    reload: async () => { loadErrorCleared = false; await list.reload(); },
    ask(kind: Confirm["kind"], provider: Provider) { confirm = { kind, provider }; },
    cancelConfirm() { confirm = null; },
    async runConfirmed() {
      if (!confirm) return;
      const { kind, provider } = confirm;
      confirming = true;
      try {
        if (kind === "toggle") await act(() => updateProvider(provider.id, { status: provider.status === "active" ? "disabled" : "active" }));
        else await act(() => deleteProvider(provider.id));
      } finally {
        confirming = false;
        confirm = null;
      }
    },
    async copyKey(p: Provider) {
      clearError();
      try {
        const { api_key } = await fetchApiKey(p.id);
        await navigator.clipboard.writeText(api_key);
        copiedId = p.id;
        setTimeout(() => { if (copiedId === p.id) copiedId = null; }, 1500);
      } catch (err) {
        actionError = errorCode(err);
      }
    },
    openEdit(p: Provider) { editing = p; },
    closeEdit() { editing = null; },
    async saveEdit(name: string, baseURL: string) {
      if (!editing) return;
      const target = editing;
      clearError();
      savingEdit = true;
      try {
        const body = editBody(target, name, baseURL);
        if (Object.keys(body).length > 0) await updateProvider(target.id, body);
        editing = null;
        loadErrorCleared = false;
        await list.reload();
      } catch (err) {
        actionError = errorCode(err);
      } finally {
        savingEdit = false;
      }
    },
  };
}

export type ProvidersState = ReturnType<typeof createProviders>;
