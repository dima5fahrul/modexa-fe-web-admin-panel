// State of P's VirtualTab. P reads the list on every mount; load() is that read, and its failure goes to
// the page error slot.
import { createApiResource } from "../../../shared/application/resource.svelte";
import { createVirtualMcp, VIRTUAL_MCPS_PATH } from "../data/mcpRepository";
import type { VirtualMCP } from "../domain/mcpGateway";
import { loadFailed, saveFailed } from "./mcpGateway.svelte";

type Report = (m: string | null) => void;

export function createVirtualTab(onError: Report) {
  const list = createApiResource<VirtualMCP[] | null>(() => VIRTUAL_MCPS_PATH);
  let name = $state("");
  let members = $state<string[]>([]);
  let busy = $state(false);
  // The first read joins the request the resource already started on mount (no duplicate GET).
  let mounted = false;

  async function load() {
    const first = !mounted;
    mounted = true;
    await list.reload({ joinInFlight: first });
    if (list.failure) onError(loadFailed(list.failure));
  }

  return {
    get items() { return list.data ?? []; },
    get name() { return name; }, set name(v: string) { name = v; },
    get members() { return members; },
    toggle(id: string) { members = members.includes(id) ? members.filter((x) => x !== id) : [...members, id]; },
    get busy() { return busy; },
    load,
    async create() {
      busy = true;
      onError(null);
      try {
        await createVirtualMcp(name, members);
        name = "";
        members = [];
        await load();
      } catch (err) { onError(saveFailed(err)); } finally { busy = false; }
    },
  };
}
