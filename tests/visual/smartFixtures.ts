import { adminBase } from './adminFixtures.ts'
import type { Fixtures } from './mockApi.ts'

// What P:pages/SmartRoutingPage.tsx reads on open: the overview, providers, models and phrases.
// 12 phrases so the page size (10) leaves a page 2. The POSTs are fixed so the notice and the
// "Try a prompt" result are the same on both sides.
const tiers = [
  { id: 'tier-1', name: 'simple', rank: 1, description: 'Short questions and small talk.', phrase_count: 4 },
  { id: 'tier-2', name: 'medium', rank: 2, description: 'Summaries, rewrites and everyday code.', phrase_count: 4 },
  { id: 'tier-3', name: 'complex', rank: 3, description: 'Long reasoning, architecture and proofs.', phrase_count: 4 },
]
const entry = (tier_id: string, model_id: string, external_model_id: string, usable = true) =>
  ({ tier_id, model_id, external_model_id, display_name: external_model_id, provider_name: 'OpenAI Production', usable })
const settings = {
  enabled: true, embedding_source: 'provider', embedding_provider_id: 'prv-1', embedding_model: 'text-embedding-3-small',
  fallback_tier_id: 'tier-2', min_confidence: 0.35, session_aware: true, session_aware_window_hours: 24,
}
const overview = {
  settings,
  tiers,
  classes: [
    { id: 'cls-1', name: 'Balanced', description: 'Good answers at a fair price.', is_default: true, keys_count: 7,
      entries: [entry('tier-1', 'mdl-2', 'gpt-4o-mini'), entry('tier-2', 'mdl-1', 'gpt-4o'), entry('tier-3', 'mdl-4', 'claude-sonnet')] },
    { id: 'cls-2', name: 'Budget', description: '', is_default: false, keys_count: 0,
      entries: [entry('tier-1', 'mdl-2', 'gpt-4o-mini'), entry('tier-2', 'mdl-5', 'gpt-3.5-turbo', false)] },
  ],
  index: { phrases: 12, embedded: 10 },
}
const providers = [
  { id: 'prv-1', name: 'OpenAI Production', status: 'active', customer_id: null },
  { id: 'prv-2', name: 'Anthropic', status: 'active', customer_id: null },
  { id: 'prv-3', name: 'Customer OpenAI', status: 'active', customer_id: 'cus-1' },
]
const model = (id: string, provider_id: string, external_model_id: string, display_name: string, status = 'active') =>
  ({ id, provider_id, external_model_id, display_name, status })
const models = [
  model('mdl-1', 'prv-1', 'gpt-4o', 'GPT-4o'),
  model('mdl-2', 'prv-1', 'gpt-4o-mini', 'GPT-4o mini'),
  model('mdl-3', 'prv-1', 'text-embedding-3-small', 'Text Embedding 3 Small'),
  model('mdl-4', 'prv-2', 'claude-sonnet', 'Claude Sonnet'),
  model('mdl-5', 'prv-1', 'gpt-3.5-turbo', '', 'disabled'),
  model('mdl-6', 'prv-3', 'gpt-4.1', 'GPT-4.1'),
]
const phrases = Array.from({ length: 12 }, (_, i) => ({
  id: `phr-${i + 1}`, tier_id: tiers[i % 3].id, tier_name: tiers[i % 3].name,
  phrase_text: `Reference phrase number ${i + 1}${i % 4 === 0 ? ' with a longer text that explains the task in more detail' : ''}`,
  embedded: i % 6 !== 5,
}))

export const smartFixtures: Fixtures = {
  ...adminBase,
  'GET /api/v1/smart-routing/': overview,
  'GET /api/v1/providers': providers,
  'GET /api/v1/models': models,
  'GET /api/v1/smart-routing/phrases': phrases,
  'PATCH /api/v1/smart-routing/settings': { settings, reindex: { ran: true, count: 12, error: '' } },
  'POST /api/v1/smart-routing/test': { tier_name: 'complex', method: 'embedding', confidence: 0.8734, latency_ms: 42 },
}
