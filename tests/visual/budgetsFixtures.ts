import { adminBase } from './adminFixtures.ts'
import { apiError, type Fixtures } from './mockApi.ts'

// What P:pages/BudgetsPage.tsx reads on open: the budget list, each budget's usage and the scope options.
// 23 budgets so the default page size (20) leaves a page 2.
const scopeOptions = {
  providers: [{ id: 'prv-1', name: 'OpenAI Production' }, { id: 'prv-2', name: 'Anthropic' }],
  models: [
    { id: 'mdl-1', name: 'GPT-4o', provider_id: 'prv-1' },
    { id: 'mdl-2', name: 'GPT-4o mini', provider_id: 'prv-1' },
    { id: 'mdl-3', name: 'Claude Sonnet', provider_id: 'prv-2' },
  ],
  users: [
    { id: 'usr-aaaaaaaa-1', name: 'Budi', email: 'budi@example.test' },
    { id: 'usr-bbbbbbbb-2', name: 'Budi', email: 'budi2@example.test' },
  ],
}
const scopes = [
  { scope_type: 'provider', target_ids: ['prv-1'] },
  { scope_type: 'model', target_ids: ['mdl-1', 'mdl-3'] },
  { scope_type: 'user', target_ids: ['usr-aaaaaaaa-1'] },
  { scope_type: 'customer', target_ids: [] as string[], scope_id: 'cus-12345678-legacy' },
]
const periods = ['5h', 'daily', 'weekly', 'monthly', 'permanent']
const budgets = Array.from({ length: 23 }, (_, i) => {
  const s = scopes[i % scopes.length]
  const token = i % 3 === 1
  return {
    id: `bud-${String(i + 1).padStart(4, '0')}-0000`,
    scope_type: s.scope_type,
    scope_id: s.scope_id ?? s.target_ids[0],
    target_ids: s.target_ids,
    limit_type: token ? 'token' : 'cost',
    limit_value: token ? 2_500_000 * (i + 1) : 12.5 * (i + 1),
    period: periods[i % periods.length],
    action_on_limit: 'block',
    created_at: '2026-12-01T02:05:00Z',
  }
})
const usage: Fixtures = {}
budgets.forEach((b, i) => {
  // Every fifth budget has no usage (the request fails): its cells show "-".
  usage[`GET /api/v1/budgets/${b.id}/usage`] = i % 5 === 4
    ? apiError(500, 'INTERNAL')
    : { budget_id: b.id, usage_current: i % 2 === 0 ? b.limit_value * 1.1 : b.limit_value / 4, period_resets_at: b.period === 'permanent' ? null : '2026-12-31T17:00:00Z' }
})

export const budgetsFixtures: Fixtures = {
  ...adminBase,
  'GET /api/v1/budgets': budgets,
  'GET /api/v1/budgets/scope-options': scopeOptions,
  ...usage,
}

// The gateway sends `null` for no budgets (Go nil slice): P shows an empty table.
export const budgetsEmptyFixtures: Fixtures = { ...budgetsFixtures, 'GET /api/v1/budgets': null }
