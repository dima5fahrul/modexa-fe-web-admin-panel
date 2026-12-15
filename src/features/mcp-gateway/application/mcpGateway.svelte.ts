// State of P:pages/MCPGatewayPage.tsx: the active tab, the workspace servers and canManage read on open,
// and the single page-level error/notice slot every tab writes to.
import { createApiResource } from "../../../shared/application/resource.svelte";
import { locale } from "../../../shared/i18n/locale.svelte";
import { MCP_CATALOG_PATH, MCP_SERVERS_PATH, MCP_SETTINGS_PATH } from "../data/mcpRepository";
import type { CatalogEntry, MCPServer, SettingsResp, TabId } from "../domain/mcpGateway";
import { errText } from "./errText";

export const loadFailed = (err: unknown): string => errText(err, locale.feedback, locale.ui("Could not load data. Try again."));
export const saveFailed = (err: unknown): string => errText(err, locale.feedback, locale.ui("Could not save changes. Try again."));

// GET /api/v1/mcp-settings. The page only reads can_manage from it; the Settings tab edits it.
export const createMcpSettings = () => createApiResource<SettingsResp>(() => MCP_SETTINGS_PATH);
// GET /api/v1/mcp-catalog (null when empty).
export const createMcpCatalog = () => createApiResource<CatalogEntry[] | null>(() => MCP_CATALOG_PATH);

export function createMcpGateway() {
  const serverList = createApiResource<MCPServer[] | null>(() => MCP_SERVERS_PATH);
  const settings = createMcpSettings();
  // The Catalog tab is open first, so its first load failure lands in the page error like P's onError.
  const catalog = createMcpCatalog();

  let tab = $state<TabId>("catalog");
  let notice = $state<string | null>(null);
  // P's `error`: until something sets or clears it, it is the failure of the loads run on open.
  let error = $state<string | null>(null);
  let initialLoad = $state(true);
  const loadError = $derived(serverList.failure ? loadFailed(serverList.failure) : catalog.failure ? loadFailed(catalog.failure) : null);

  // P swallows a settings failure: canManage stays false.
  const canManage = $derived(settings.failure ? false : settings.data?.can_manage ?? false);
  const servers = $derived(serverList.data ?? []);

  function setError(v: string | null) { initialLoad = false; error = v; }
  function setNotice(v: string | null) { notice = v; }
  // P's loadServers(): an error on failure, the previous error kept on success.
  async function loadServers() {
    if (initialLoad) setError(loadError);
    await serverList.reload();
    if (serverList.failure) setError(loadFailed(serverList.failure));
  }

  return {
    get tab() { return tab; },
    set tab(v: TabId) { tab = v; },
    get canManage() { return canManage; },
    get servers() { return servers; },
    get error() { return initialLoad ? loadError : error; },
    get notice() { return notice; },
    setError,
    setNotice,
    loadServers,
    onAdded(m: string) {
      notice = m;
      setError(null);
      void loadServers();
      tab = "servers";
    },
  };
}

export type McpGatewayState = ReturnType<typeof createMcpGateway>;
