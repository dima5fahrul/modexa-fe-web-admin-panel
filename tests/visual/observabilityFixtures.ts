import { adminBase } from './adminFixtures.ts'
import { apiError, type Fixtures } from './mockApi.ts'

// What P:pages/ObservabilityPage.tsx reads after "Muat ringkasan": the summary of the range.
export const observabilityFixtures: Fixtures = {
  ...adminBase,
  'GET /api/v1/observability/summary': {
    available: true,
    request_volume: 12840,
    token_usage: { input: 4_210_500, output: 1_380_250 },
    cost_usd: 182.47,
    latency_ms: { p50: 412.4, p95: 1380.6, p99: 2950 },
    throughput_tokens_per_second: 86.44,
  },
}

export const observabilityEmptyFixtures: Fixtures = {
  ...adminBase,
  'GET /api/v1/observability/summary': {
    available: false,
    request_volume: 0,
    token_usage: { input: 0, output: 0 },
    cost_usd: 0,
    latency_ms: { p50: 0, p95: 0, p99: 0 },
    throughput_tokens_per_second: 0,
  },
}

export const observabilityErrorFixtures: Fixtures = { ...adminBase, 'GET /api/v1/observability/summary': apiError(500, 'INTERNAL') }
