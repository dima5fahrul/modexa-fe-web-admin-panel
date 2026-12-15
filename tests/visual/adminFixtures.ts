import { apiError, loadFixtures, type Fixtures } from './mockApi.ts'

// Base for admin cases: fixtures/admin.json (the platform admin's profile and a config with the
// Smart Routing module on) is the single source; mockApi already loads it for the admin persona.
// Page fixtures are added by each page's task.
export const adminBase: Fixtures = loadFixtures('admin')

// What the prototype's pages under the shell cases fetch (HomePage on `/`, ModelCatalogPage on
// `/models/catalog`). The page area is masked, so empty lists and a failed summary are enough.
export const shellPageFixtures: Fixtures = {
  'GET /api/v1/observability/summary': apiError(503, 'UNAVAILABLE'),
  'GET /api/v1/providers': [],
  'GET /api/v1/models': [],
  'GET /api/v1/budgets': [],
}
