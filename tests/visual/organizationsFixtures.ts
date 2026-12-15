import { adminBase } from './adminFixtures.ts'
import type { Fixtures } from './mockApi.ts'

// What P:pages/OrganizationsPage.tsx reads on open: one server page of companies (limit 20).
// 22 companies in total, so a page 2 (offset 20) exists with two rows.
const org = (n: number, status: 'active' | 'suspended') => ({
  id: `org-${String(n).padStart(4, '0')}`,
  name: `PT Contoh ${n}`,
  address: `Jl. Sudirman No. ${n}, Jakarta`,
  pic_name: `PIC ${n}`,
  pic_phone: `+62 812 0000 ${String(n).padStart(4, '0')}`,
  balance_usd: n * 12.5,
  status,
  created_at: '2026-12-01T02:05:00Z',
  active_keys: n % 4,
  spent_usd: n * 0.0425,
  owner_email: `owner${n}@example.test`,
})
const all = Array.from({ length: 22 }, (_, i) => org(i + 1, i % 5 === 1 ? 'suspended' : 'active'))

export const organizationsFixtures: Fixtures = {
  ...adminBase,
  'GET /api/v1/organizations?limit=20&offset=0': { items: all.slice(0, 20), total: all.length },
  'GET /api/v1/organizations?limit=20&offset=20': { items: all.slice(20), total: all.length },
}
