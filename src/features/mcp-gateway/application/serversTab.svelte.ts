// State of P's ServersTab: test connection, the enable/disable and delete confirmations, and which
// server the credentials, tools or tool-filter modal is open for. Errors and notices go to the page slot.
import { locale } from "../../../shared/i18n/locale.svelte";
import { deleteServer, setServerStatus, testServer } from "../data/mcpRepository";
import type { MCPServer } from "../domain/mcpGateway";
import { saveFailed } from "./mcpGateway.svelte";

export interface ServersTabProps {
  reload: () => Promise<void>;
  onError: (m: string | null) => void;
  onNotice: (m: string | null) => void;
}

export function createServersTab(props: ServersTabProps) {
  let toggling = $state<MCPServer | null>(null);
  let deleting = $state<MCPServer | null>(null);
  let connecting = $state<MCPServer | null>(null);
  let toolsFor = $state<MCPServer | null>(null);
  let filterFor = $state<MCPServer | null>(null);
  let busy = $state(false);
  const fail = (err: unknown) => props.onError(saveFailed(err));

  return {
    get toggling() { return toggling; }, set toggling(v: MCPServer | null) { toggling = v; },
    get deleting() { return deleting; }, set deleting(v: MCPServer | null) { deleting = v; },
    get connecting() { return connecting; }, set connecting(v: MCPServer | null) { connecting = v; },
    get toolsFor() { return toolsFor; }, set toolsFor(v: MCPServer | null) { toolsFor = v; },
    get filterFor() { return filterFor; }, set filterFor(v: MCPServer | null) { filterFor = v; },
    get busy() { return busy; },
    async test(s: MCPServer) {
      props.onError(null);
      try {
        const r = await testServer(s.id);
        if (r.ok) props.onNotice(locale.ui("{name}: connection works, {count} tools, {ms} ms.", { name: s.name, count: r.tools_count, ms: r.latency_ms }));
        else props.onError(`${s.name}: ${r.error ?? ""}`);
        await props.reload();
      } catch (err) { fail(err); }
    },
    async confirmToggle() {
      if (!toggling) return;
      busy = true;
      try {
        await setServerStatus(toggling.id, toggling.status === "active" ? "disabled" : "active");
        toggling = null;
        await props.reload();
      } catch (err) { fail(err); toggling = null; } finally { busy = false; }
    },
    async confirmDelete() {
      if (!deleting) return;
      busy = true;
      try {
        await deleteServer(deleting.id);
        deleting = null;
        await props.reload();
      } catch (err) { fail(err); deleting = null; } finally { busy = false; }
    },
  };
}

export type ServersTabState = ReturnType<typeof createServersTab>;
