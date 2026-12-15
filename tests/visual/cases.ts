import type { Page } from '@playwright/test'
import { adminBase, shellPageFixtures } from './adminFixtures.ts'
import { homeErrorFixtures, homeFixtures, homePartialFixtures } from './homeFixtures.ts'
import { apiError, type Fixtures } from './mockApi.ts'
import { catalogFixtures, catalogNoProvidersFixtures } from './catalogFixtures.ts'
import { budgetsEmptyFixtures, budgetsFixtures } from './budgetsFixtures.ts'
import { smartFixtures } from './smartFixtures.ts'
import { usersFixtures } from './usersFixtures.ts'
import { organizationsFixtures } from './organizationsFixtures.ts'
import { settingsErrorFixtures, settingsFixtures, settingsSavedFixtures } from './settingsFixtures.ts'
import { mcpFixtures, mcpReadonlyFixtures } from './mcpFixtures.ts'
import { libraryEmptyFixtures, libraryFixtures } from './libraryFixtures.ts'
import { providersEmptyFixtures, providersFixtures, providersTestFailFixtures } from './providersFixtures.ts'
import { observabilityEmptyFixtures, observabilityErrorFixtures, observabilityFixtures } from './observabilityFixtures.ts'
import type { Lang, Persona, Theme } from './personas.ts'

/** Which app a page is: `prototype` = P: (../dashboard), `portal` = this Svelte admin panel. The value
 *  `portal` is only a name kept from the user portal's harness; it never means the user portal here. */
export type Side = 'prototype' | 'portal'

export interface VisualCase {
  name: string
  path: string
  persona: Persona
  /** Selector that appears once the page has its data on screen. */
  ready: string
  /** Runs on both pages after `ready` (open a dialog, type, hover...); `side` says which app the page is. */
  act?: (page: Page, side: Side) => Promise<void>
  /** true: widths {1440, 390} x themes x languages. Otherwise 1440 / light / id. */
  full?: boolean
  /** Extra or replacing fixtures for this case, keyed "METHOD /api/v1/path". */
  overrides?: Fixtures
  /** Selectors whose content is left out of both comparisons (DOM: `[masked]`, screenshot: hidden + painted over). */
  mask?: string[]
  /** Viewport width when not `full` (default 1440). */
  width?: number
}


// Shell (sidebar, topbar, footer). The page area is masked: Task 4 renders a placeholder there.
const SHELL = { persona: 'admin' as const, ready: '.app-topbar', mask: ['.app-content'], overrides: shellPageFixtures }
// Beranda: the "updated HH:MM" stamp is the wall clock on each side.
const HOME = { persona: 'admin' as const, path: '/', ready: '.overview-kpi-value', mask: ['.overview-updated'] }
// Observability loads only on "Muat ringkasan". The frozen clock makes the default range identical on both sides.
const loadSummary = (done: string) => async (page: Page) => {
  await page.click('.admin-inline-form .admin-button')
  await page.locator(done).first().waitFor()
  await page.locator('.admin-inline-form .admin-button:not([disabled])').waitFor()
}
const OBSERVABILITY = { persona: 'admin' as const, path: '/observability', ready: '.admin-inline-form' }
// Model providers: the list loads on open; the add form sits above it.
const PROVIDERS = { persona: 'admin' as const, path: '/models/providers', ready: '.admin-table tbody tr td:not([colspan])', overrides: providersFixtures }
// Budgets: the list, each budget's usage and the scope options load on open; the create form sits above.
const BUDGETS = { persona: 'admin' as const, path: '/models/budgets-limits', ready: '.admin-table tbody .admin-badge', overrides: budgetsFixtures }
const openRowModal = (button: string) => async (page: Page) => {
  await page.click(`.admin-table tbody tr:first-child ${button}`)
  await page.locator('dialog.admin-modal[open] .admin-modal-actions').waitFor()
}
// Model catalog: providers and models load on open; 24 models fill a page 2.
const CATALOG = { persona: 'admin' as const, path: '/models/catalog', ready: '.admin-table tbody tr td:not([colspan])', overrides: catalogFixtures }
// Smart Routing: overview, providers, models and phrases load on open. Panels: settings, tiers, classes, phrases, test.
const SMART = { persona: 'admin' as const, path: '/models/smart-routing', ready: '.smart-map', overrides: smartFixtures }
// Users: the list loads on open; the first row is a customer user with a balance button.
const USERS = { persona: 'admin' as const, path: '/users', ready: '.admin-table tbody tr td:not([colspan])', overrides: usersFixtures }
// Companies: one server page (limit 20) loads on open; 22 companies give a page 2 at offset 20.
const ORGS = { persona: 'admin' as const, path: '/organizations', ready: '.admin-table tbody tr td', overrides: organizationsFixtures }
// Prompt and Skill Library: the list and the customers (scope names) load on open.
// Settings: the workspace settings load on open; saving PATCHes them and shows a success or error line.
const SETTINGS = { persona: 'admin' as const, path: '/settings', ready: '.admin-form input', overrides: settingsFixtures }
const saveSettings = (done: string) => async (page: Page) => {
  await page.fill('.admin-form label:nth-of-type(2) input', 'Asia/Makassar')
  await page.click('.admin-form button[type="submit"]')
  await page.locator(done).first().waitFor()
  await page.locator('.admin-form button[type="submit"]:not([disabled])').waitFor()
}
const PROMPTS = { persona: 'admin' as const, path: '/prompt-repository', ready: '.admin-table tbody tr td:not([colspan])', overrides: libraryFixtures }
const SKILLS = { ...PROMPTS, path: '/skills-repository' }
const openAddPrompt = async (page: Page) => {
  await page.click('.library-toolbar .admin-button')
  await page.locator('dialog.admin-modal[open] .modexa-select-trigger').click()
  await page.locator('[role="listbox"] [role="option"]').nth(2).waitFor()
}
const orgsPage2 = async (page: Page) => {
  await page.click('.admin-page > .admin-modal-actions .admin-button:last-child')
  await page.locator('.admin-table tbody tr:nth-child(2)').waitFor()
  await page.locator('.admin-table tbody tr:nth-child(3)').waitFor({ state: 'detached' })
}
const openBalance = async (page: Page) => {
  await page.click('.admin-table tbody tr:first-child .admin-button-secondary')
  await page.locator('dialog.admin-modal[open] .admin-modal-actions').waitFor()
}
const openPanelModal = (panel: number, form: string) => async (page: Page) => {
  await page.locator('.smart-panel').nth(panel).locator('.smart-head .admin-button').click()
  await page.locator(`dialog.admin-modal[open] ${form} .admin-modal-actions`).waitFor()
}
// MCP Gateway: servers and settings load on open; the Catalog tab (default) loads the catalog.
const MCP = { persona: 'admin' as const, path: '/mcp-gateway', ready: '.mcp-card', overrides: mcpFixtures }
const mcpServersTab = async (page: Page) => {
  await page.click('.mcp-tab:nth-child(2)')
  await page.locator('.admin-table tbody tr td').first().waitFor()
}
const mcpServerModal = (button: number, done: string) => async (page: Page) => {
  await mcpServersTab(page)
  await page.click(`.admin-table tbody tr:first-child .admin-actions .admin-button:nth-child(${button})`)
  await page.locator(`dialog.admin-modal[open] ${done}`).waitFor()
}
const mcpTab = (n: number, done: string) => async (page: Page) => {
  await page.click(`.mcp-tab:nth-child(${n})`)
  await page.locator(done).first().waitFor()
}
const modelsToggle = '.app-nav-toggle[aria-controls="submenu-models"]'

export const cases: VisualCase[] = [
  { name: 'login', path: '/login', persona: 'anon', ready: 'form', full: true },
  {
    name: 'login-error', path: '/login', persona: 'anon', ready: 'form',
    overrides: { 'POST /api/v1/auth/login': apiError(401, 'AUTH_INVALID_CREDENTIALS') },
    act: async (page) => {
      await page.fill('input[name="email"]', 'member@acme.test')
      await page.fill('input[name="password"]', 'wrong-password')
      await page.click('button[type="submit"]')
      await page.locator('[role="alert"]').waitFor()
    },
  },
  { ...SHELL, name: 'shell', path: '/', full: true },
  {
    ...SHELL, name: 'shell-collapsed', path: '/',
    act: async (page) => {
      await page.click('.app-brand-collapse')
      await page.locator('.app-sidebar.collapsed').waitFor()
    },
  },
  { ...SHELL, name: 'shell-models-open', path: '/models/catalog', ready: '#submenu-models' },
  {
    ...SHELL, name: 'shell-models-closed', path: '/models/catalog', ready: '#submenu-models',
    act: async (page) => {
      await page.click(modelsToggle)
      await page.locator('#submenu-models').waitFor({ state: 'detached' })
    },
  },
  {
    ...SHELL, name: 'shell-smart-off', path: '/models/catalog', ready: '#submenu-models',
    overrides: { ...shellPageFixtures, 'GET /api/v1/me/config': { ...(adminBase['GET /api/v1/me/config'] as object), smart_routing_module: false } },
  },
  {
    ...SHELL, name: 'shell-mobile-open', path: '/', width: 390,
    act: async (page) => {
      await page.click('.app-menu-toggle')
      await page.locator('.app-sidebar.open').waitFor()
    },
  },
  { ...SHELL, name: 'module-edge-control', path: '/edge-control', ready: '.admin-page', mask: [] },
  { ...SHELL, name: 'module-models', path: '/models', ready: '.admin-page', mask: [] },
  { ...SHELL, name: 'module-unknown', path: '/nope', ready: '.admin-page', mask: [] },
  { ...HOME, name: 'home', full: true, overrides: homeFixtures },
  {
    ...HOME, name: 'home-24h', overrides: homeFixtures,
    act: async (page) => {
      await page.click('.overview-period button:nth-child(1)')
      await page.locator('.overview-period button:nth-child(1)[aria-pressed="true"]').waitFor()
      await page.locator('.overview-refresh:not([disabled])').waitFor()
    },
  },
  { ...HOME, name: 'home-partial', overrides: homePartialFixtures, ready: '.overview-inventory-unavailable' },
  { ...HOME, name: 'home-error', overrides: homeErrorFixtures, ready: '.overview-error' },
  { ...OBSERVABILITY, name: 'observability', full: true, overrides: observabilityFixtures, act: loadSummary('.admin-summary-grid') },
  { ...OBSERVABILITY, name: 'observability-empty', overrides: observabilityEmptyFixtures, act: loadSummary('.admin-summary-grid') },
  { ...OBSERVABILITY, name: 'observability-error', overrides: observabilityErrorFixtures, act: loadSummary('[role="alert"]') },
  { ...PROVIDERS, name: 'providers', full: true },
  { ...PROVIDERS, name: 'providers-empty', overrides: providersEmptyFixtures, ready: '.admin-table thead',
    // The empty tbody has no height: wait for the loading row to go instead.
    act: async (page) => { await page.locator('.admin-table [aria-busy="true"]').waitFor({ state: 'detached' }) },
  },
  {
    ...PROVIDERS, name: 'providers-add',
    act: async (page) => {
      await page.fill('.admin-form input:not([type])', 'Mistral')
      await page.click('.admin-form .modexa-select-trigger')
      await page.locator('[role="listbox"] [role="option"]').first().waitFor()
    },
  },
  {
    ...PROVIDERS, name: 'providers-test-fail', overrides: providersTestFailFixtures,
    act: async (page) => {
      await page.fill('.admin-form input[type="url"]', 'https://api.anthropic.com')
      await page.fill('.admin-form input[type="password"]', 'sk-ant-test')
      await page.click('.admin-field-row .admin-button-secondary')
      await page.locator('.admin-form [role="status"]').waitFor()
    },
  },
  { ...PROVIDERS, name: 'providers-edit', act: openRowModal('.admin-icon-actions button:nth-child(2)') },
  { ...PROVIDERS, name: 'providers-delete', act: openRowModal('.admin-icon-button-danger') },
  { ...CATALOG, name: 'catalog', full: true },
  {
    ...CATALOG, name: 'catalog-search',
    act: async (page) => {
      // "Model 2", "Model 20" to "Model 24": six rows once the debounced search applies.
      await page.fill('input[type="search"]', 'Model 2')
      await page.locator('.admin-table tbody tr:nth-child(7)').waitFor({ state: 'detached' })
    },
  },
  {
    ...CATALOG, name: 'catalog-page2',
    act: async (page) => {
      await page.locator('.pager-btn', { hasText: /^2$/ }).click()
      await page.locator('.admin-table tbody tr:nth-child(5)').waitFor({ state: 'detached' })
    },
  },
  { ...CATALOG, name: 'catalog-edit', act: openRowModal('.admin-button-secondary') },
  {
    ...CATALOG, name: 'catalog-sync',
    act: async (page) => {
      await page.click('.admin-inline-form .admin-button')
      await page.locator('details summary').first().waitFor()
      await page.locator('.admin-inline-form .admin-button:not([disabled])').waitFor()
    },
  },
  { ...BUDGETS, name: 'budgets', full: true },
  {
    ...BUDGETS, name: 'budgets-form-error',
    act: async (page) => {
      await page.fill('.admin-form input[inputmode="decimal"]', 'abc')
      await page.click('.admin-form button[type="submit"]')
      await page.locator('.admin-form small[role="alert"]').nth(1).waitFor()
    },
  },
  {
    ...BUDGETS, name: 'budgets-scope-select',
    act: async (page) => {
      await page.click('.msel-trigger')
      await page.locator('.msel-list [role="option"]').first().waitFor()
    },
  },
  {
    ...BUDGETS, name: 'budgets-page2',
    act: async (page) => {
      await page.locator('.pager-btn', { hasText: /^2$/ }).click()
      await page.locator('.admin-table tbody tr:nth-child(4)').waitFor({ state: 'detached' })
    },
  },
  { ...BUDGETS, name: 'budgets-empty', overrides: budgetsEmptyFixtures, ready: '.admin-table thead',
    act: async (page) => { await page.locator('.msel-trigger').waitFor() },
  },
  { ...SMART, name: 'smart-admin', full: true },
  { ...SMART, name: 'smart-admin-tier-modal', act: openPanelModal(1, '.admin-modal-form') },
  { ...SMART, name: 'smart-admin-class-modal', act: openPanelModal(2, '.smart-modal-form') },
  {
    ...SMART, name: 'smart-admin-reindex',
    act: async (page) => {
      await page.locator('.smart-panel .smart-actions button[type="submit"]').first().click()
      await page.locator('.smart-notice').waitFor()
      await page.locator('.smart-panel .smart-actions button[type="submit"]:not([disabled])').first().waitFor()
    },
  },
  {
    ...SMART, name: 'smart-admin-test',
    act: async (page) => {
      await page.fill('.smart-test textarea', 'Design a sharded database for a global chat app.')
      await page.click('.smart-test button[type="submit"]')
      await page.locator('.smart-test-result').waitFor()
    },
  },
  { ...ORGS, name: 'organizations', full: true },
  { ...ORGS, name: 'organizations-page2', act: orgsPage2 },
  { ...ORGS, name: 'organizations-balance', act: openRowModal('.admin-button-secondary') },
  { ...ORGS, name: 'organizations-toggle', act: openRowModal('.admin-button-danger') },
  { ...USERS, name: 'users', full: true },
  {
    ...USERS, name: 'users-invite',
    act: async (page) => {
      await page.fill('.admin-form input[name="customer_id"]', 'cus-0009')
      await page.fill('.admin-form input[name="email"]', 'baru@example.test')
      await page.fill('.admin-form input[name="name"]', 'Pengguna Baru')
      await page.click('.admin-form button[type="submit"]')
      await page.locator('.admin-page > .admin-error').waitFor()
      await page.locator('.admin-form button[type="submit"]:not([disabled])').waitFor()
    },
  },
  { ...USERS, name: 'users-balance', act: openBalance },
  {
    ...USERS, name: 'users-balance-error',
    act: async (page) => {
      await openBalance(page)
      await page.fill('dialog.admin-modal[open] input[type="number"]', '0')
      await page.click('dialog.admin-modal[open] button[type="submit"]')
      await page.locator('dialog.admin-modal[open] .admin-error').waitFor()
    },
  },
  { ...PROMPTS, name: 'prompt-repo', full: true },
  { ...SKILLS, name: 'skill-repo', full: true },
  { ...PROMPTS, name: 'prompt-repo-form', act: openAddPrompt },
  { ...PROMPTS, name: 'prompt-repo-history', act: openRowModal('.admin-icon-button:first-child') },
  { ...PROMPTS, name: 'prompt-repo-delete', act: openRowModal('.admin-icon-button-danger') },
  { ...SKILLS, name: 'skill-repo-empty', overrides: libraryEmptyFixtures, ready: '.admin-table tbody td.admin-empty',
    // Loading and empty share the same cell (no markup tells them apart): wait until the list request
    // has settled, then for the cell again (the empty row replaces the loading row).
    act: async (page) => {
      await page.waitForLoadState('networkidle')
      await page.locator('.admin-table tbody td.admin-empty').waitFor()
    },
  },
  { ...CATALOG, name: 'catalog-no-providers', overrides: catalogNoProvidersFixtures, ready: '.admin-page-sub a[href="/models/providers"]' },
  { ...MCP, name: 'mcp-catalog', full: true },
  {
    ...MCP, name: 'mcp-add-server',
    act: async (page) => {
      await page.click('.mcp-toolbar .admin-button')
      await page.locator('dialog.admin-modal[open] .admin-modal-actions').waitFor()
      await page.locator('dialog.admin-modal[open] .modexa-select-trigger').nth(2).click()
      await page.locator('[role="listbox"] [role="option"]').nth(1).click()
      await page.locator('dialog.admin-modal[open] input[type="password"]').waitFor()
    },
  },
  { ...MCP, name: 'mcp-servers', act: mcpServersTab },
  { ...MCP, name: 'mcp-connect', act: mcpServerModal(2, '.admin-modal-actions') },
  {
    ...MCP, name: 'mcp-tools', act: async (page) => {
      await mcpServerModal(3, '.mcp-tool-item:first-child')(page)
      await page.locator('dialog.admin-modal[open] .admin-modal-actions .admin-button').waitFor()
    },
  },
  { ...MCP, name: 'mcp-filter', act: mcpServerModal(4, '.admin-modal-actions') },
  { ...MCP, name: 'mcp-sessions', full: true, act: mcpTab(3, '.admin-table tbody tr td') },
  {
    ...MCP, name: 'mcp-sessions-revoke', act: async (page) => {
      await mcpTab(3, '.admin-table tbody tr td')(page)
      await page.click('.admin-table tbody tr:first-child .admin-button-danger')
      await page.locator('dialog[open] .admin-button-danger').waitFor()
    },
  },
  { ...MCP, name: 'mcp-virtual', act: mcpTab(4, '.admin-table tbody tr td') },
  { ...MCP, name: 'mcp-settings', act: mcpTab(5, '.mcp-settings-grid') },
  { ...MCP, name: 'mcp-settings-readonly', overrides: mcpReadonlyFixtures, act: mcpTab(5, '.mcp-settings-grid') },
  { ...SETTINGS, name: 'settings', full: true },
  { ...SETTINGS, name: 'settings-saved', overrides: settingsSavedFixtures, act: saveSettings('.admin-page > .admin-success') },
  { ...SETTINGS, name: 'settings-error', overrides: settingsErrorFixtures, act: saveSettings('.admin-page > .admin-error') },
]

export interface Variant { width: number; theme: Theme; lang: Lang }

export function variants(c: VisualCase): Variant[] {
  if (!c.full) return [{ width: c.width ?? 1440, theme: 'light', lang: 'id' }]
  const out: Variant[] = []
  for (const width of [1440, 390]) for (const theme of ['light', 'dark'] as const) for (const lang of ['id', 'en'] as const) out.push({ width, theme, lang })
  return out
}
