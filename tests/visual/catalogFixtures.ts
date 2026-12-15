import { adminBase } from './adminFixtures.ts'
import type { Fixtures } from './mockApi.ts'

// What P:pages/ModelCatalogPage.tsx reads on open: providers (for names) and the whole model list.
// 24 models so the default page size (20) leaves a page 2.
const providers = [
  { id: 'prv-1', name: 'OpenAI Production' },
  { id: 'prv-2', name: 'Anthropic' },
]
const models = Array.from({ length: 24 }, (_, i) => ({
  id: `mdl-${i + 1}`,
  provider_id: i % 3 === 0 ? 'prv-2' : 'prv-1',
  external_model_id: `model-${i + 1}`,
  display_name: `Model ${i + 1}`,
  context_window: i % 4 === 0 ? null : 8000 * (i + 1),
  input_price_per_1m_tokens: i % 5 === 0 ? null : 0.15 * (i + 1),
  output_price_per_1m_tokens: i % 5 === 0 ? null : 0.6 * (i + 1),
  status: i % 6 === 2 ? 'disabled' : 'active',
}))

export const catalogFixtures: Fixtures = {
  ...adminBase,
  'GET /api/v1/providers': providers,
  'GET /api/v1/models': models,
  'POST /api/v1/models/sync': {
    providers: [
      { provider_id: 'prv-1', synced: 18, status: 'ok' },
      { provider_id: 'prv-2', synced: 0, status: 'failed', detail: 'no active provider key to authenticate the sync call' },
    ],
  },
}

// No provider yet (the gateway's nil slice): sync is disabled and the page links to Model Providers.
export const catalogNoProvidersFixtures: Fixtures = { ...adminBase, 'GET /api/v1/providers': null, 'GET /api/v1/models': null }
