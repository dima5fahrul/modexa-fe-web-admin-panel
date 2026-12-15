// Pure rules of P:pages/MCPGatewayPage.tsx (Catalog and Workspace servers tabs).
export interface CredField { name: string; kind: string; label: string; secret: boolean; required: boolean; description?: string }
export interface CatalogEntry {
  id: string; slug: string; name: string; description: string; repository_url: string; website_url: string;
  transport: string; remote_url: string; command: string; args: string[]; credential_fields: CredField[];
  auth_type: string; categories: string[]; source: string; version: string; license: string; tier: string;
}
export interface MCPServer {
  id: string; name: string; endpoint_url: string; auth_type: string; status: string; transport: string;
  command: string; args: string[]; credential_mode: string; credential_fields: CredField[];
  has_shared_credentials: boolean; tools_allow: string[]; tools_deny: string[];
  health_status: string; health_checked_at: string | null; health_error: string; catalog_entry_id: string | null;
}
export interface Tool { name: string; title?: string; description?: string; inputSchema?: unknown }
export interface ToolList { tools: Tool[]; total: number; filtered_out: number }
export interface MCPSettings {
  tool_call_timeout_sec: number; max_concurrent_sessions: number; session_idle_ttl_sec: number;
  allowed_transports: string[]; health_check_interval_sec: number;
  stdio_enabled: boolean; stdio_allowed_commands: string[]; allow_private_network: boolean;
}
// The on/off settings, each shown as a checkbox.
export type FlagKey = Extract<keyof MCPSettings, "stdio_enabled" | "allow_private_network">;
export interface SettingsResp { settings: MCPSettings; platform_fields_editable: boolean; can_manage: boolean }

export type TabId = "catalog" | "servers" | "sessions" | "virtual" | "settings";

export function healthKind(h: string): "healthy" | "unhealthy" | "unknown" {
  return h === "healthy" || h === "unhealthy" ? h : "unknown";
}

type Filterable = Pick<CatalogEntry, "name" | "description" | "categories" | "transport" | "tier">;
export function filterCatalog<T extends Filterable>(items: T[], q: string, transport: string, tier: string): T[] {
  const needle = q.trim().toLowerCase();
  return items.filter((e) =>
    (!transport || e.transport === transport) && (!tier || e.tier === tier) &&
    (!needle || `${e.name} ${e.description} ${e.categories.join(" ")}`.toLowerCase().includes(needle)));
}

export const splitList = (v: string): string[] => v.split(",").map((x) => x.trim()).filter(Boolean);

// Only the filled-in values are sent.
export const filled = (vals: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.entries(vals).filter(([, v]) => v));

export interface MCPSession {
  id: string; mcp_server_id: string; server_name: string; user_id: string; user_email: string; status: string;
  upstream_session_id: string; credential_keys: string[]; connected_at: string; last_used_at: string | null;
  call_count: number; last_error: string; live: boolean;
}
export interface VirtualMCP { id: string; name: string; member_server_ids: string[]; created_at: string }

// P's session badge class by status.
export const sessionBadge = (st: string): string =>
  st === "connected" ? "admin-badge-active" : st === "revoked" || st === "error" ? "admin-badge-disabled" : "";
