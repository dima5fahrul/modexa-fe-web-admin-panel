import { adminBase } from './adminFixtures.ts'
import type { Fixtures } from './mockApi.ts'

// What P:components/LibraryManager.tsx reads on open for a platform admin: the library list and the
// customers (scope names). Opening a prompt's history or edit form reads its versions.
const customers = [
  { id: 'cus-11111111-aaaa', name: 'PT Contoh Satu' },
  { id: 'cus-22222222-bbbb', name: 'PT Contoh Dua' },
]
const item = (kind: 'p' | 's', n: number) => ({
  id: `${kind}-${String(n).padStart(4, '0')}`,
  customer_id: n % 3 === 0 ? 'cus-11111111-aaaa' : n % 5 === 0 ? 'cus-99999999-gone' : null,
  name: kind === 'p' ? `Prompt ringkasan ${n}` : `skill-pencarian-${n}`,
  description: n % 2 ? `Deskripsi item ${n}` : '',
  tags: n % 2 ? ['writing', 'support'] : ['engineering'],
  status: n % 4 === 1 ? 'published' : 'draft',
  updated_at: '2026-12-01T02:05:00Z',
  current_version_number: (n % 3) + 1,
  ...(kind === 's' && n === 1 ? { source_url: 'https://github.com/example/skills', license: 'MIT', author: 'Example' } : {}),
})
const prompts = Array.from({ length: 6 }, (_, i) => item('p', i + 1))
const skills = Array.from({ length: 4 }, (_, i) => item('s', i + 1))
const versions = [
  { id: 'v-3', version_number: 3, content: 'Ringkas {{text}} dalam {{language}}.\nGunakan poin.', created_at: '2026-12-01T02:05:00Z' },
  { id: 'v-2', version_number: 2, content: 'Ringkas {{text}}.', created_at: '2026-11-20T08:00:00Z' },
  { id: 'v-1', version_number: 1, content: 'Ringkas teks ini.', created_at: '2026-11-01T08:00:00Z' },
]

export const libraryFixtures: Fixtures = {
  ...adminBase,
  'GET /api/v1/customers': customers,
  'GET /api/v1/prompts': prompts,
  'GET /api/v1/skills': skills,
  'GET /api/v1/prompts/p-0001/versions': versions,
}

// The gateway returns null for an empty list (Go nil slice).
export const libraryEmptyFixtures: Fixtures = { ...libraryFixtures, 'GET /api/v1/skills': null }
