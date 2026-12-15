import { adminBase } from './adminFixtures.ts'
import { apiError, type Fixtures } from './mockApi.ts'

// What P:pages/UsersPage.tsx (through P:lib/SimpleCrudPage.tsx) reads on open: the user list.
// Customer users get an "Adjust balance" button; a platform user (no customer_id) shows "-".
const users = [
  { id: 'usr-0001', customer_id: 'cus-0001', email: 'budi@example.test', name: 'Budi Santoso', status: 'active', created_at: '2026-12-01T02:05:00Z', balance_usd: 125.5 },
  { id: 'usr-0002', customer_id: null, email: 'admin@example.test', name: 'Platform Admin', status: 'active', created_at: '2026-11-20T08:30:00Z' },
  { id: 'usr-0003', customer_id: 'cus-0002', email: 'sari@example.test', name: 'Sari Dewi', status: 'invited', created_at: '2026-12-10T11:00:00Z', balance_usd: 0.0425 },
  { id: 'usr-0004', customer_id: 'cus-0003', email: 'andi@example.test', name: 'Andi', status: 'disabled', created_at: '2026-12-12T16:45:00Z' },
]

export const usersFixtures: Fixtures = {
  ...adminBase,
  'GET /api/v1/users': users,
  // The invite fails so the page error shows next to the filled form.
  'POST /api/v1/users/invite': apiError(409, 'CONFLICT'),
}
