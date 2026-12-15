// State of P:pages/OrganizationsPage.tsx: the server page read on open, paging, the status toggle,
// the balance modal and their errors (set and cleared at the same moments as the prototype).
import { codeOr } from "../../../shared/application/codeOr";
import { createApiResource } from "../../../shared/application/resource.svelte";
import type { OrgInfo } from "../../../shared/domain/org";
import { locale } from "../../../shared/i18n/locale.svelte";
import { adjustOrgBalance, setOrgStatus } from "../data/organizationsRepository";
import { orgsPath, PAGE_SIZE, validateTopup } from "../domain/organizations";

// The code or fallback is stored; the view words it with feedback() (switching language updates it).
const saveFailed = (err: unknown) => codeOr(err, () => locale.ui("Could not save changes. Try again."));

export function createOrganizations() {
  let offset = $state(0);
  const orgs = createApiResource<{ items: OrgInfo[] | null; total: number }>(() => orgsPath(offset));

  let target = $state<OrgInfo | null>(null);
  let amount = $state("");
  let reference = $state("");
  let note = $state("");
  let busy = $state(false);
  let formError = $state<string | null>(null);
  let actionError = $state<string | null>(null);
  let toggling = $state<OrgInfo | null>(null);

  const total = $derived(orgs.data?.total ?? 0);
  const items = $derived(orgs.data?.items ?? []);

  return {
    orgs,
    get items() { return items; },
    get total() { return total; },
    get offset() { return offset; },
    get hasPages() { return total > PAGE_SIZE; },
    get isFirst() { return offset === 0; },
    get isLast() { return offset + PAGE_SIZE >= total; },
    prev() { offset = Math.max(0, offset - PAGE_SIZE); },
    next() { offset = offset + PAGE_SIZE; },
    get actionError() { return actionError; },
    get busy() { return busy; },

    get target() { return target; },
    get amount() { return amount; },
    set amount(v: string) { amount = v; },
    get reference() { return reference; },
    set reference(v: string) { reference = v; },
    get note() { return note; },
    set note(v: string) { note = v; },
    get formError() { return formError; },
    openBalance(o: OrgInfo) { amount = ""; reference = ""; note = ""; formError = null; target = o; },
    closeBalance() { target = null; },
    async submit() {
      if (!target) return;
      const invalid = validateTopup(amount, reference);
      if (invalid) { formError = locale.ui(invalid); return; }
      busy = true;
      formError = null;
      try {
        await adjustOrgBalance(target.id, Number(amount), reference, note);
        target = null;
        await orgs.reload();
      } catch (err) {
        formError = saveFailed(err);
      } finally {
        busy = false;
      }
    },

    get toggling() { return toggling; },
    askToggle(o: OrgInfo) { toggling = o; },
    cancelToggle() { toggling = null; },
    async toggle() {
      const o = toggling;
      toggling = null;
      if (!o) return;
      actionError = null;
      try {
        await setOrgStatus(o.id, o.status === "active" ? "suspended" : "active");
        await orgs.reload();
      } catch (err) {
        actionError = saveFailed(err);
      }
    },
  };
}

export type OrganizationsState = ReturnType<typeof createOrganizations>;
