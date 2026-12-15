// State of P's SessionsTab and VirtualTab. P reads both lists on every mount (sessions also whenever the
// workspace servers change); load() is that read, and its failure goes to the page error slot.
import { createApiResource } from "../../../shared/application/resource.svelte";
import { locale } from "../../../shared/i18n/locale.svelte";
import { createVirtualMcp, MCP_SESSIONS_PATH, reconnectSession, revokeSession, VIRTUAL_MCPS_PATH } from "../data/mcpRepository";
import type { MCPSession, VirtualMCP } from "../domain/mcpGateway";
import { loadFailed, saveFailed } from "./mcpGateway.svelte";

type Report = (m: string | null) => void;

export function createSessionsTab(onError: Report, onNotice: Report) {
  const list = createApiResource<MCPSession[] | null>(() => MCP_SESSIONS_PATH);
  // P shows its skeleton until the first load settles, cached data or not.
  let settled = $state(false);
  let revoking = $state<MCPSession | null>(null);
  let busy = $state(false);

  async function load() {
    await list.reload();
    settled = true;
    if (list.failure) onError(loadFailed(list.failure));
  }

  return {
    get loading() { return !settled; },
    // P keeps its previous rows when a load fails.
    get rows() { return list.data ?? []; },
    get revoking() { return revoking; }, set revoking(v: MCPSession | null) { revoking = v; },
    get busy() { return busy; },
    load,
    async reconnect(s: MCPSession) {
      try {
        await reconnectSession(s.id);
        onNotice(locale.ui("Session reconnected."));
      } catch (err) { onError(saveFailed(err)); }
      await load();
    },
    async revoke() {
      if (!revoking) return;
      busy = true;
      try {
        await revokeSession(revoking.id);
        revoking = null;
        await load();
      } catch (err) { onError(saveFailed(err)); revoking = null; } finally { busy = false; }
    },
  };
}

export function createVirtualTab(onError: Report) {
  const list = createApiResource<VirtualMCP[] | null>(() => VIRTUAL_MCPS_PATH);
  let name = $state("");
  let members = $state<string[]>([]);
  let busy = $state(false);

  async function load() {
    await list.reload();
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
