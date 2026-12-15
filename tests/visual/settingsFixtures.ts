import { adminBase } from './adminFixtures.ts'
import { apiError, type Fixtures } from './mockApi.ts'

// What P:pages/SettingsPage.tsx reads on open (the workspace settings) and its PATCH on save.
const settings = {
  id: 'ws-0001',
  customer_id: null,
  workspace_name: 'Modexa Gateway',
  timezone: 'Asia/Jakarta',
  date_format: 'DD/MM/YYYY',
  theme_preference: 'system',
}

export const settingsFixtures: Fixtures = { ...adminBase, 'GET /api/v1/settings': settings }
// Save succeeds: the gateway echoes the stored settings.
export const settingsSavedFixtures: Fixtures = { ...settingsFixtures, 'PATCH /api/v1/settings': { ...settings, timezone: 'Asia/Makassar' } }
// Save fails with a gateway error code.
export const settingsErrorFixtures: Fixtures = { ...settingsFixtures, 'PATCH /api/v1/settings': apiError(500, 'INTERNAL') }
