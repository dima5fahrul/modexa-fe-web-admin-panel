import type { Page } from '@playwright/test'
import { apiError, type Fixtures } from './mockApi.ts'
import type { Lang, Persona, Theme } from './personas.ts'

/** `portal` = this admin panel (name kept from the user portal's harness). */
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
]

export interface Variant { width: number; theme: Theme; lang: Lang }

export function variants(c: VisualCase): Variant[] {
  if (!c.full) return [{ width: c.width ?? 1440, theme: 'light', lang: 'id' }]
  const out: Variant[] = []
  for (const width of [1440, 390]) for (const theme of ['light', 'dark'] as const) for (const lang of ['id', 'en'] as const) out.push({ width, theme, lang })
  return out
}
