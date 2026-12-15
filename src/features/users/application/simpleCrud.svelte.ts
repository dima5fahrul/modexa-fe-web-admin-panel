// State of P:lib/SimpleCrudPage.tsx: the list read on open, the create form and the page error.
import type { Snippet } from "svelte";
import { codeOr } from "../../../shared/application/codeOr";
import { createApiResource } from "../../../shared/application/resource.svelte";
import { locale } from "../../../shared/i18n/locale.svelte";

export interface CrudField { name: string; label: string; placeholder?: string; required?: boolean; type?: "text" | "email" }
export interface CrudColumn<T> { label: string; cell: Snippet<[T]> }

export function createSimpleCrud<T>(listPath: () => string, create: (body: Record<string, string>) => Promise<unknown>) {
  const list = createApiResource<T[] | null>(listPath);
  // P's load() clears `error` when it starts and sets the code on failure; create clears it too.
  // Until the first setError the initial load's error is shown.
  let error = $state<string | null>(null);
  let initialLoad = $state(true);
  let values = $state<Record<string, string>>({});
  let creating = $state(false);

  const rows = $derived(list.data ?? []);
  const loadError = $derived(list.failure ? codeOr(list.failure, () => locale.ui("Could not load data. Try again.")) : null);

  function setError(v: string | null) {
    initialLoad = false;
    error = v;
  }
  async function reload() {
    setError(null);
    await list.reload();
    if (list.failure) setError(loadError);
  }

  return {
    get rows() { return rows; },
    get loading() { return list.loading; },
    get error() { return initialLoad ? loadError : error; },
    get creating() { return creating; },
    value(name: string) { return values[name] ?? ""; },
    setValue(name: string, v: string) { values = { ...values, [name]: v }; },
    reload,
    async submit() {
      setError(null);
      creating = true;
      try {
        await create($state.snapshot(values));
        values = {};
        await reload();
      } catch (err) {
        setError(codeOr(err, () => locale.ui("Could not save changes. Try again.")));
      } finally {
        creating = false;
      }
    },
  };
}

export type SimpleCrud<T> = ReturnType<typeof createSimpleCrud<T>>;
