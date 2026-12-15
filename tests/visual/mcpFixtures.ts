import { adminBase } from './adminFixtures.ts'
import type { Fixtures } from './mockApi.ts'

// What P:pages/MCPGatewayPage.tsx reads on open: the workspace servers, the MCP settings (can_manage)
// and, on the Catalog tab, the catalog. Opening the Tools modal reads that server's tools.
const cred = (name: string, label: string, secret: boolean, required: boolean, description?: string) =>
  ({ name, kind: 'header', label, secret, required, ...(description ? { description } : {}) })
const entry = (n: number, over: Record<string, unknown>) => ({
  id: `cat-${n}`, slug: `entry-${n}`, name: `Entry ${n}`, description: `Description of entry ${n}.`,
  repository_url: `https://github.com/example/entry-${n}`, website_url: '', transport: 'http',
  remote_url: `https://mcp${n}.example.com/mcp`, command: '', args: [], credential_fields: [], auth_type: 'none',
  categories: [], source: 'registry', version: '1.0.0', license: 'MIT', tier: 'official', ...over,
})
const catalog = [
  entry(1, { name: 'GitHub', categories: ['developer', 'git', 'code'], auth_type: 'api_key',
    credential_fields: [cred('Authorization', 'GitHub token', true, true, 'A personal access token.')] }),
  entry(2, { name: 'Filesystem', transport: 'stdio', remote_url: '', command: 'npx', args: ['-y', '@mcp/fs'], tier: 'community', categories: ['storage'], license: '' }),
  entry(3, { name: 'Weather', transport: 'sse', tier: 'community', categories: ['data'], repository_url: '' }),
  entry(4, { name: 'Notion', categories: ['docs', 'productivity'] }),
]
const server = (n: number, over: Record<string, unknown>) => ({
  id: `srv-${n}`, name: `Server ${n}`, endpoint_url: `https://srv${n}.example.com/mcp`, auth_type: 'none', status: 'active',
  transport: 'http', command: '', args: [], credential_mode: 'shared', credential_fields: [], has_shared_credentials: false,
  tools_allow: [], tools_deny: [], health_status: 'healthy', health_checked_at: '2026-12-01T02:05:00Z', health_error: '',
  catalog_entry_id: null, ...over,
})
const servers = [
  server(1, { name: 'GitHub', credential_mode: 'per_user', catalog_entry_id: 'cat-1', tools_allow: ['search_repos', 'get_issue'], tools_deny: ['delete_repo'],
    credential_fields: [cred('Authorization', 'GitHub token', true, true, 'A personal access token.'), cred('X-Org', '', false, false)] }),
  server(2, { name: 'Filesystem', transport: 'stdio', endpoint_url: '', command: 'npx', args: ['-y', '@mcp/fs'], health_status: 'unhealthy', health_error: 'process exited with status 1', status: 'disabled' }),
  server(3, { name: 'Weather', transport: 'sse', health_status: 'unknown', health_checked_at: null }),
]
const tools = {
  tools: [
    { name: 'search_repos', description: 'Search repositories by keyword.' },
    { name: 'get_issue', title: 'Get issue', description: 'Read one issue.' },
  ],
  total: 3, filtered_out: 1,
}
const settings = {
  settings: { tool_call_timeout_sec: 30, max_concurrent_sessions: 10, session_idle_ttl_sec: 900, allowed_transports: ['http', 'sse'],
    health_check_interval_sec: 300, stdio_enabled: false, stdio_allowed_commands: [], allow_private_network: false },
  platform_fields_editable: true, can_manage: true,
}

const session = (n: number, over: Record<string, unknown>) => ({
  id: `ses-${n}`, mcp_server_id: 'srv-1', upstream_session_id: `up-${n}`, connected_at: '2026-11-30T10:00:00Z', server_name: 'GitHub', user_id: `usr-${n}`, user_email: `user${n}@acme.test`,
  status: 'connected', live: true, call_count: 12, last_used_at: '2026-12-01T02:05:00Z', last_error: '',
  credential_keys: ['Authorization', 'X-Org'], ...over,
})
const sessions = [
  session(1, {}),
  session(2, { mcp_server_id: 'srv-3', server_name: 'Weather', status: 'error', live: false, call_count: 0, last_used_at: null,
    last_error: 'upstream returned 401', credential_keys: [] }),
  session(3, { status: 'revoked', live: false, call_count: 4, last_used_at: '2026-11-20T09:30:00Z', credential_keys: ['Authorization'] }),
]
const virtualMcps = [
  { id: 'vm-1', name: 'Dev tools', member_server_ids: ['srv-1', 'srv-3'], created_at: '2026-11-28T08:15:00Z' },
  { id: 'vm-2', name: 'Files only', member_server_ids: ['srv-2'], created_at: '2026-12-02T14:40:00Z' },
]

export const mcpFixtures: Fixtures = {
  ...adminBase,
  'GET /api/v1/mcp-catalog': catalog,
  'GET /api/v1/mcp-servers': servers,
  'GET /api/v1/mcp-settings': settings,
  'GET /api/v1/mcp-servers/srv-1/tools': tools,
  'GET /api/v1/mcp-sessions': sessions,
  'GET /api/v1/virtual-mcps': virtualMcps,
}

export const mcpReadonlyFixtures: Fixtures = {
  ...mcpFixtures,
  'GET /api/v1/mcp-settings': {
    ...settings,
    settings: { ...settings.settings, stdio_enabled: true, stdio_allowed_commands: ['npx', 'uvx'] },
    platform_fields_editable: false, can_manage: false,
  },
}
