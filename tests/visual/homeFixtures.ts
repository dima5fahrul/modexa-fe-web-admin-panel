import { adminBase } from './adminFixtures.ts'
import { apiError, type Fixtures } from './mockApi.ts'

// What P:pages/HomePage.tsx reads on `/`: the observability summary and the three inventories.
export const homeFixtures: Fixtures = {
  ...adminBase,
  'GET /api/v1/observability/summary': {
    available: true,
    request_volume: 12840,
    error_count: 37,
    error_rate_percent: 0.288,
    token_usage: { input: 4_210_500, output: 1_380_250 },
    cost_usd: 182.47,
    latency_ms: { p50: 412, p95: 1380, p99: 2950 },
    throughput_tokens_per_second: 86.4,
  },
  'GET /api/v1/providers': [{ status: 'active' }, { status: 'active' }, { status: 'disabled' }],
  'GET /api/v1/models': [{ status: 'active' }, { status: 'active' }, { status: 'active' }, { status: 'deprecated' }],
  'GET /api/v1/budgets': [{ id: 'b1' }, { id: 'b2' }],
}

export const homePartialFixtures: Fixtures = { ...homeFixtures, 'GET /api/v1/budgets': apiError(500, 'INTERNAL') }
export const homeErrorFixtures: Fixtures = { ...homeFixtures, 'GET /api/v1/observability/summary': apiError(500, 'INTERNAL') }
