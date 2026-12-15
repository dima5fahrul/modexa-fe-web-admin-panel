// Form state of P's AddServerModal, ConnectModal, ToolsModal and FilterModal. Each modal is mounted
// per open, so its state starts from the entry or server it was opened for and no refetch resets it.
import { createApiResource } from "../../../shared/application/resource.svelte";
import { locale } from "../../../shared/i18n/locale.svelte";
import { addServer, callTool, connectServer, setToolFilter, toolsPath } from "../data/mcpRepository";
import { filled, splitList, type CatalogEntry, type CredField, type MCPServer, type ToolList } from "../domain/mcpGateway";
import { loadFailed, saveFailed } from "./mcpGateway.svelte";

const DEFAULT_SHARED_FIELD: CredField = { name: "Authorization", label: "Authorization", secret: true, required: false, kind: "header" };

export function createAddServerForm(entry: CatalogEntry | null, onDone: (m: string) => void) {
  let name = $state(entry?.name ?? "");
  let transport = $state(entry?.transport ?? "http");
  let url = $state(entry?.remote_url ?? "");
  let command = $state(entry?.command ?? "");
  let args = $state((entry?.args ?? []).join(" "));
  let authType = $state(entry?.auth_type ?? "none");
  let mode = $state("per_user");
  const shared = $state<Record<string, string>>({});
  let busy = $state(false);
  let err = $state<string | null>(null);
  const fields = entry?.credential_fields ?? [];

  return {
    get name() { return name; }, set name(v: string) { name = v; },
    get transport() { return transport; }, set transport(v: string) { transport = v; },
    get url() { return url; }, set url(v: string) { url = v; },
    get command() { return command; }, set command(v: string) { command = v; },
    get args() { return args; }, set args(v: string) { args = v; },
    get authType() { return authType; }, set authType(v: string) { authType = v; },
    get mode() { return mode; }, set mode(v: string) { mode = v; },
    shared,
    get sharedFields() { return fields.length > 0 ? fields : [DEFAULT_SHARED_FIELD]; },
    get busy() { return busy; },
    get err() { return err; },
    async submit() {
      busy = true;
      err = null;
      try {
        const stdio = transport === "stdio";
        await addServer({
          catalog_entry_id: entry?.id, name, transport, endpoint_url: stdio ? "" : url,
          command: stdio ? command : "", args: stdio ? args.split(/\s+/).filter(Boolean) : [],
          auth_type: authType, credential_mode: mode,
          shared_credentials: mode === "shared" ? filled(shared) : undefined,
        });
        onDone(locale.ui("Server {name} added to the workspace.", { name }));
      } catch (e) {
        err = saveFailed(e);
      } finally {
        busy = false;
      }
    },
  };
}

export function createConnectForm(server: MCPServer, onDone: (m: string) => void) {
  const vals = $state<Record<string, string>>({});
  let busy = $state(false);
  let err = $state<string | null>(null);
  return {
    fields: server.credential_fields,
    vals,
    get busy() { return busy; },
    get err() { return err; },
    async submit() {
      busy = true;
      err = null;
      try {
        await connectServer(server.id, filled(vals));
        onDone(locale.ui("Connected to {name} with your own session.", { name: server.name }));
      } catch (e) {
        err = saveFailed(e);
      } finally { busy = false; }
    },
  };
}

export function createToolsRunner(server: MCPServer) {
  const list = createApiResource<ToolList>(() => toolsPath(server.id));
  let runErr = $state<string | null>(null);
  let ranOnce = $state(false);
  let picked = $state<string | null>(null);
  let args = $state("{}");
  let out = $state<string | null>(null);
  let running = $state(false);

  const tools = $derived(list.data?.tools ?? null);
  // P selects the first tool once the list arrives.
  const sel = $derived(picked ?? tools?.[0]?.name ?? "");
  const loadErr = $derived(list.failure ? loadFailed(list.failure) : null);

  return {
    get tools() { return tools; },
    get meta() { return list.data; },
    // P's err: the load failure until a run clears or replaces it.
    get err() { return ranOnce ? runErr : loadErr; },
    get sel() { return sel; }, set sel(v: string) { picked = v; },
    get args() { return args; }, set args(v: string) { args = v; },
    get out() { return out; },
    get running() { return running; },
    async run() {
      running = true;
      ranOnce = true;
      runErr = null;
      out = null;
      try {
        const parsed: unknown = args.trim() ? JSON.parse(args) : {};
        const r = await callTool(server.id, sel, parsed);
        out = JSON.stringify(r.result, null, 2);
      } catch (e) {
        runErr = e instanceof SyntaxError ? locale.ui("Arguments must be valid JSON.") : saveFailed(e);
      } finally { running = false; }
    },
  };
}

export function createFilterForm(server: MCPServer, onDone: () => void) {
  let allow = $state(server.tools_allow.join(", "));
  let deny = $state(server.tools_deny.join(", "));
  let err = $state<string | null>(null);
  return {
    get allow() { return allow; }, set allow(v: string) { allow = v; },
    get deny() { return deny; }, set deny(v: string) { deny = v; },
    get err() { return err; },
    async submit() {
      try {
        await setToolFilter(server.id, splitList(allow), splitList(deny));
        onDone();
      } catch (e) { err = saveFailed(e); }
    },
  };
}
