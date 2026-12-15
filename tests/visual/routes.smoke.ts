import { expect, test } from '@playwright/test'
import { cases } from './cases.ts'
import { loadFixtures, mockApi, unmatched, type Fixtures } from './mockApi.ts'
import { prepare, type Persona } from './personas.ts'

// One visual case per route, reused for its persona, fixtures and "page has content" selector.
const byName = (name: string) => {
  const c = cases.find((x) => x.name === name)
  if (!c) throw new Error(`no visual case ${name}`)
  return c
}
interface SmokeRoute { path: string; persona: Persona; ready: string; overrides?: Record<string, unknown>; landsOn?: string }
const fromCase = (name: string, path?: string, landsOn?: string): SmokeRoute => {
  const c = byName(name)
  return { path: path ?? c.path, persona: c.persona, ready: c.ready, overrides: c.overrides, landsOn }
}
const home = (path: string): SmokeRoute => fromCase('home', path, '/')

const routes: SmokeRoute[] = [
  fromCase('login'),
  fromCase('home'),
  fromCase('observability'),
  fromCase('providers'),
  fromCase('catalog'),
  fromCase('budgets'),
  fromCase('smart-admin'),
  fromCase('users'),
  fromCase('organizations'),
  fromCase('prompt-repo'),
  fromCase('skill-repo'),
  fromCase('settings'),
  fromCase('mcp-catalog'),
  fromCase('module-edge-control'),
  // Retired prototype pages and unknown nested paths go to /.
  ...['/models/routing-rules', '/models/complexity-router', '/models/pricing-overrides', '/governance', '/governance/policies',
    '/plugins', '/adaptive-routing', '/webhooks', '/guardrails', '/alerting', '/nope/deeper'].map(home),
  // Without a token every page goes to /login.
  { path: '/models/catalog', persona: 'anon', ready: 'form', landsOn: '/login' },
]

// Paths whose fixture answers an error status on purpose (apiError/respond with $status >= 400).
const failingPaths = (persona: Persona, overrides: Fixtures = {}): Set<string> => {
  const table: Fixtures = { ...loadFixtures('common'), ...loadFixtures(persona), ...overrides }
  const failing = Object.entries(table).filter(([, v]) => typeof v === 'object' && v !== null && '$status' in v && (v as { $status: number }).$status >= 400)
  return new Set(failing.map(([key]) => key.slice(key.indexOf(' ') + 1).split('?')[0]))
}

for (const r of routes) {
  test(`${r.persona} ${r.path}`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    // The browser logs "Failed to load resource" for every error status; only the fixtures that answer
    // an error on purpose (a budget without usage, a failed summary) are expected, anything else fails.
    const intended = failingPaths(r.persona, r.overrides)
    const isIntended = (m: { text(): string; location(): { url: string } }) => {
      if (!m.text().startsWith('Failed to load resource')) return false
      const url = m.location().url
      return url !== '' && intended.has(new URL(url).pathname)
    }
    page.on('console', (m) => { if (m.type() === 'error' && !isIntended(m)) errors.push(m.text()) })
    await prepare(page, { persona: r.persona, theme: 'light', lang: 'id' })
    await mockApi(page, r.persona, r.overrides)
    await page.goto(r.path)
    await expect(page.locator(r.ready).first()).toBeAttached({ timeout: 15_000 })
    await expect(page.locator('#root')).not.toBeEmpty()
    if (r.landsOn) await expect(page).toHaveURL((u) => `${u.pathname}${u.search}` === r.landsOn)
    expect(errors, 'console errors').toEqual([])
    expect(unmatched.get(page), 'endpoints without fixture').toEqual([])
  })
}
