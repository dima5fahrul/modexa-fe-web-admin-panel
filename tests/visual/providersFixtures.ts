import { adminBase } from './adminFixtures.ts'
import { apiError, type Fixtures } from './mockApi.ts'

// What P:pages/ProvidersPage.tsx reads on open: the provider list (statuses and online flags mixed).
export const providersFixtures: Fixtures = {
  ...adminBase,
  'GET /api/v1/providers': [
    { id: 'prv-1', customer_id: null, name: 'OpenAI Production', type: 'openai', base_url: 'https://api.openai.com/v1', status: 'active', online: true, created_at: '2026-11-02T08:15:00Z' },
    { id: 'prv-2', customer_id: null, name: 'Anthropic', type: 'anthropic', base_url: 'https://api.anthropic.com', status: 'active', online: false, created_at: '2026-11-20T13:40:00Z' },
    { id: 'prv-3', customer_id: null, name: 'Vertex Gemini', type: 'google', base_url: null, status: 'disabled', online: false, created_at: '2026-12-01T02:05:00Z' },
    { id: 'prv-4', customer_id: null, name: 'Local vLLM', type: 'custom_openai_compatible', base_url: 'http://vllm.internal:8000/v1', status: 'active', online: true, created_at: '2026-12-10T21:30:00Z' },
  ],
}

// The gateway sends `null` for an empty list (Go nil slice): the page shows an empty table.
export const providersEmptyFixtures: Fixtures = { ...adminBase, 'GET /api/v1/providers': null }

export const providersTestFailFixtures: Fixtures = {
  ...providersFixtures,
  'POST /api/v1/providers/test-connection': apiError(422, 'PROVIDER_TYPE_MISMATCH_ANTHROPIC'),
}
