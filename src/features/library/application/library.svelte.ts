// State of P:components/LibraryManager.tsx for one kind: the list and the customers read on open, the
// search, the add/edit form, the publish/delete confirmation and the version history. The page error is
// set and cleared at the same moments as the prototype's `error`.
import { codeOr } from "../../../shared/application/codeOr";
import { debounced } from "../../../shared/application/debounced.svelte";
import { createListPager } from "../../../shared/application/listPager.svelte";
import { createApiResource } from "../../../shared/application/resource.svelte";
import { ApiError } from "../../../shared/data/apiClient";
import { parseTags } from "../../../shared/domain/tags";
import { locale } from "../../../shared/i18n/locale.svelte";
import {
  addVersion, createItem, CUSTOMERS_PATH, deleteItem, getVersions, libraryPath, setItemStatus, updateItem,
} from "../data/libraryRepository";
import { createCustomerId, filterItems, type Customer, type LibraryItem, type LibraryKind, type PromptVersion } from "../domain/library";

export type LibraryConfirm = { kind: "delete" | "status"; item: LibraryItem };

const generic = () => locale.t("common.error.generic");

export function createLibraryManager(kind: LibraryKind) {
  const list = createApiResource<LibraryItem[] | null>(() => libraryPath(kind));
  // Every admin-panel session is a platform admin, so the customers are always read (failures ignored).
  const customerList = createApiResource<Customer[] | null>(() => CUSTOMERS_PATH);

  // Until the first action sets or clears it, the page error is the initial load's failure.
  let error = $state<string | null>(null);
  let initialLoad = $state(true);
  const loadError = $derived(list.failure ? codeOr(list.failure, generic) : null);
  function setError(v: string | null) { initialLoad = false; error = v; }

  let query = $state("");
  const search = debounced(() => query);

  const items = $derived(list.failure ? [] : list.loading ? null : list.data ?? []);
  const customers = $derived(customerList.data ?? []);
  const visible = $derived(filterItems(items ?? [], search.value));
  const pager = createListPager(() => visible, () => search.value, 20);

  let form = $state<{ item: LibraryItem | null } | null>(null);
  let name = $state("");
  let description = $state("");
  let tags = $state("");
  let content = $state("");
  let original = $state("");
  let scope = $state("platform");
  let publish = $state(false);
  let formError = $state<string | null>(null);
  let saving = $state(false);

  let confirm = $state<LibraryConfirm | null>(null);
  let confirming = $state(false);
  let history = $state<{ item: LibraryItem; versions: PromptVersion[] } | null>(null);

  async function load() {
    await list.reload();
    if (list.failure) setError(loadError);
  }

  return {
    get items() { return items; },
    get visible() { return visible; },
    get customers() { return customers; },
    pager,
    get error() { return initialLoad ? loadError : error; },
    get query() { return query; },
    set query(v: string) { query = v; },
    customerName(id: string | null): string {
      return id === null ? locale.ui("Platform (all customers)") : customers.find((x) => x.id === id)?.name ?? id.slice(0, 8);
    },

    get form() { return form; },
    get name() { return name; }, set name(v: string) { name = v; },
    get description() { return description; }, set description(v: string) { description = v; },
    get tags() { return tags; }, set tags(v: string) { tags = v; },
    get content() { return content; }, set content(v: string) { content = v; },
    get original() { return original; },
    get scope() { return scope; }, set scope(v: string) { scope = v; },
    get publish() { return publish; }, set publish(v: boolean) { publish = v; },
    get formError() { return formError; },
    get saving() { return saving; },
    async openForm(item: LibraryItem | null) {
      formError = null;
      setError(null);
      name = item?.name ?? "";
      description = item?.description ?? "";
      tags = item?.tags.join(", ") ?? "";
      publish = item?.status === "published";
      scope = item?.customer_id ?? "platform";
      let current = item?.content ?? "";
      if (item && kind === "prompts") {
        try {
          current = (await getVersions(kind, item.id))[0]?.content ?? "";
        } catch (err) {
          setError(codeOr(err, generic));
          return;
        }
      }
      content = current;
      original = current;
      form = { item };
    },
    closeForm() { form = null; },
    async save() {
      const item = form?.item ?? null;
      const cleanName = name.trim();
      if (!cleanName) { formError = locale.ui("Name cannot be empty."); return; }
      if (!content.trim()) { formError = locale.ui("Content cannot be empty."); return; }
      saving = true;
      formError = null;
      const meta = { name: cleanName, description: description.trim(), tags: parseTags(tags), status: publish ? "published" as const : "draft" as const };
      try {
        if (item) {
          await updateItem(kind, item.id, meta);
          if (content !== original) await addVersion(kind, item.id, content);
        } else {
          await createItem(kind, { ...meta, content, customer_id: createCustomerId(scope) });
        }
        form = null;
        await load();
      } catch (err) {
        formError = err instanceof ApiError ? locale.feedback(err.code) : generic();
      } finally {
        saving = false;
      }
    },

    get confirm() { return confirm; },
    get confirming() { return confirming; },
    ask(next: LibraryConfirm) { confirm = next; },
    cancelConfirm() { confirm = null; },
    async runConfirmed() {
      const c = confirm;
      if (!c) return;
      confirming = true;
      setError(null);
      try {
        if (c.kind === "delete") await deleteItem(kind, c.item.id);
        else await setItemStatus(kind, c.item.id, c.item.status === "published" ? "draft" : "published");
        confirm = null;
        await load();
      } catch (err) {
        confirm = null;
        setError(codeOr(err, generic));
      } finally {
        confirming = false;
      }
    },

    get history() { return history; },
    async openHistory(item: LibraryItem) {
      try {
        history = { item, versions: await getVersions(kind, item.id) };
      } catch (err) {
        setError(codeOr(err, generic));
      }
    },
    closeHistory() { history = null; },
  };
}

export type LibraryManagerState = ReturnType<typeof createLibraryManager>;
