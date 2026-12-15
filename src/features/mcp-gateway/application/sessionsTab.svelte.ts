// State of P's SessionsTab. P reads the list on every mount and whenever the workspace servers change;
// load() is that read, and its failure goes to the page error slot.
import { createApiResource } from "../../../shared/application/resource.svelte";
import { locale } from "../../../shared/i18n/locale.svelte";
import { MCP_SESSIONS_PATH, reconnectSession, revokeSession } from "../data/mcpRepository";
import type { MCPSession } from "../domain/mcpGateway";
import { loadFailed, saveFailed } from "./mcpGateway.svelte";

type Report = (m: string | null) => void;

export function createSessionsTab(onError: Report, onNotice: Report) {
  const list = createApiResource<MCPSession[] | null>(() => MCP_SESSIONS_PATH);
  // P shows its skeleton until the first load settles, cached data or not.
  let settled = $state(false);
  let revoking = $state<MCPSession | null>(null);
  let busy = $state(false);
  // The first read joins the request the resource already started on mount (no duplicate GET).
  let mounted = false;

  async function load() {
    const first = !mounted;
    mounted = true;
    await list.reload({ joinInFlight: first });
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
