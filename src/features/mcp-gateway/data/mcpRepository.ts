// API of P:pages/MCPGatewayPage.tsx. Lists read on open go through createApiResource (paths below);
// mutations go through apiClient, which marks the cache stale when they settle.
import { apiDelete, apiPatch, apiPost } from "../../../shared/data/apiClient";
import type { MCPSettings, SettingsResp } from "../domain/mcpGateway";

export const MCP_SERVERS_PATH = "/api/v1/mcp-servers";
export const MCP_SETTINGS_PATH = "/api/v1/mcp-settings";
export const MCP_CATALOG_PATH = "/api/v1/mcp-catalog";
export const toolsPath = (id: string): string => `${MCP_SERVERS_PATH}/${id}/tools`;

export interface TestResult { ok: boolean; latency_ms: number; tools_count: number; error?: string }
export interface ToolCallResult { result: { content: unknown; isError: boolean }; latency_ms: number }

export const addServer = (body: Record<string, unknown>): Promise<unknown> => apiPost(MCP_SERVERS_PATH, body);
export const testServer = (id: string): Promise<TestResult> => apiPost<TestResult>(`${MCP_SERVERS_PATH}/${id}/test`, {});
export const setServerStatus = (id: string, status: string): Promise<unknown> => apiPatch(`${MCP_SERVERS_PATH}/${id}/status`, { status });
export const deleteServer = (id: string): Promise<unknown> => apiDelete(`${MCP_SERVERS_PATH}/${id}`);
export const connectServer = (id: string, credentials: Record<string, string>): Promise<unknown> =>
  apiPost(`${MCP_SERVERS_PATH}/${id}/connect`, { credentials });
export const callTool = (id: string, name: string, args: unknown): Promise<ToolCallResult> =>
  apiPost<ToolCallResult>(`${MCP_SERVERS_PATH}/${id}/tools/call`, { name, arguments: args });
export const setToolFilter = (id: string, allow: string[], deny: string[]): Promise<unknown> =>
  apiPatch(`${MCP_SERVERS_PATH}/${id}/tool-filter`, { tools_allow: allow, tools_deny: deny });

export const MCP_SESSIONS_PATH = "/api/v1/mcp-sessions";
export const VIRTUAL_MCPS_PATH = "/api/v1/virtual-mcps";
export const reconnectSession = (id: string): Promise<unknown> => apiPost(`${MCP_SESSIONS_PATH}/${id}/reconnect`);
export const revokeSession = (id: string): Promise<unknown> => apiDelete(`${MCP_SESSIONS_PATH}/${id}`);
export const createVirtualMcp = (name: string, memberServerIds: string[]): Promise<unknown> =>
  apiPost(VIRTUAL_MCPS_PATH, { name, member_server_ids: memberServerIds });
export const saveMcpSettings = (s: MCPSettings): Promise<SettingsResp> => apiPatch<SettingsResp>(MCP_SETTINGS_PATH, s);
