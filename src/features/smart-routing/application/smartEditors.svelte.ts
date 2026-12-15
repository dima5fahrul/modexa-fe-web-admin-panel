// The editing parts of P:pages/SmartRoutingPage.tsx: tier and class dialogs, delete confirmation,
// make-default, reference phrases (filter, paging, add) and "Try a prompt".
import { createListPager } from "../../../shared/application/listPager.svelte";
import { NON_CHAT, type SmartClass, type SmartPhrase, type SmartTier } from "../../../shared/domain/smart";
import { locale } from "../../../shared/i18n/locale.svelte";
import {
  addPhrase as postPhrase, deleteItem, makeDefaultClass, saveClass as putClass, saveTier as putTier, testPrompt,
  type TestResult,
} from "../data/smartRoutingRepository";
import type { SmartRoutingState } from "./smartRouting.svelte";

export type Target = { kind: "tier"; item: SmartTier } | { kind: "class"; item: SmartClass } | { kind: "phrase"; item: SmartPhrase };
export interface TierDraft { id: string | null; name: string; rank: string; description: string }
export interface ClassDraft { id: string | null; name: string; description: string; is_default: boolean; picks: Record<string, string> }

export function createSmartEditors(page: SmartRoutingState) {
  let target = $state.raw<Target | null>(null);
  let busy = $state(false);
  let tierModal = $state<TierDraft | null>(null);
  let classModal = $state<ClassDraft | null>(null);
  let tierFilter = $state("");
  let newPhrase = $state({ tier_id: "", text: "" });
  let sample = $state("");
  let result = $state.raw<TestResult | null>(null);

  const platformProviders = $derived(new Set(page.providers.filter((p) => p.customer_id === null && p.status === "active").map((p) => p.id)));
  const chatModels = $derived(page.models.filter((m) => m.status === "active" && platformProviders.has(m.provider_id) && !NON_CHAT.test(m.external_model_id)));
  const shown = $derived(page.phrases.filter((p) => !tierFilter || p.tier_id === tierFilter));
  const pager = createListPager(() => shown, () => tierFilter, 10);

  // P closes the dialog on failure too, then shows the page error.
  async function run(action: () => Promise<unknown>, close: () => void) {
    busy = true;
    page.setError(null);
    try {
      await action();
      close();
      await page.reload();
    } catch (err) { close(); page.fail(err); } finally { busy = false; }
  }

  return {
    get target() { return target; },
    get busy() { return busy; },
    get tierModal() { return tierModal; },
    get classModal() { return classModal; },
    get chatModels() { return chatModels; },
    get tierFilter() { return tierFilter; },
    set tierFilter(v: string) { tierFilter = v; },
    get newPhrase() { return newPhrase; },
    get sample() { return sample; },
    set sample(v: string) { sample = v; },
    get result() { return result; },
    pager,
    providerName: (id: string) => page.providers.find((p) => p.id === id)?.name ?? "",
    ask(t: Target | null) { target = t; },
    confirmDelete() {
      const t = target;
      if (!t) return;
      return run(() => deleteItem(t.kind, t.item.id), () => { target = null; });
    },
    openTier(t: SmartTier | null) {
      const tiers = page.data?.tiers ?? [];
      tierModal = t
        ? { id: t.id, name: t.name, rank: String(t.rank), description: t.description }
        : { id: null, name: "", rank: String(Math.max(0, ...tiers.map((x) => x.rank)) + 1), description: "" };
    },
    closeTier() { tierModal = null; },
    saveTier() {
      const m = tierModal;
      if (!m) return;
      return run(() => putTier(m.id, { name: m.name, rank: Number(m.rank) || 0, description: m.description }), () => { tierModal = null; });
    },
    openClass(c: SmartClass | null) {
      const picks: Record<string, string> = {};
      for (const t of page.data?.tiers ?? []) picks[t.id] = c?.entries.find((x) => x.tier_id === t.id)?.model_id ?? "";
      classModal = { id: c?.id ?? null, name: c?.name ?? "", description: c?.description ?? "", is_default: c?.is_default ?? false, picks };
    },
    closeClass() { classModal = null; },
    saveClass() {
      const m = classModal;
      if (!m) return;
      const body = {
        name: m.name, description: m.description, is_default: m.is_default,
        entries: Object.entries(m.picks).map(([tier_id, model_id]) => ({ tier_id, model_id })),
      };
      return run(() => putClass(m.id, body), () => { classModal = null; });
    },
    async makeDefault(c: SmartClass) {
      page.setError(null);
      try { await makeDefaultClass(c.id); await page.reload(); } catch (err) { page.fail(err); }
    },
    async addPhrase() {
      page.setError(null);
      page.setNotice(null);
      try {
        const res = await postPhrase({ tier_id: newPhrase.tier_id, phrase_text: newPhrase.text });
        newPhrase.text = "";
        if (res.warning) page.setNotice({ kind: "warn", text: locale.ui("The phrase was saved, but it could not be embedded yet. Use Re-index once the embedding source works.") });
        await page.reload();
      } catch (err) { page.fail(err); }
    },
    async runTest() {
      page.setError(null);
      try { result = await testPrompt(sample); } catch (err) { result = null; page.fail(err); }
    },
  };
}

export type SmartEditorsState = ReturnType<typeof createSmartEditors>;
