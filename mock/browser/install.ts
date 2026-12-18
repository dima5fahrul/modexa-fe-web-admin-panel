/// <reference lib="dom" />
// Mock build (`npm run build:mock`, used for the Vercel prototype): answers /api and /v1 inside the
// browser from the same fixtures as `npm run dev:mock`, so the deployed admin panel needs no gateway.
// A demo platform admin is signed in on the first visit. After logging out, any email and password work.
import type { FixtureResponse, Fixtures } from '../../tests/visual/mockApi.ts'
import { adminFixtures } from '../fixtures.ts'

const TOKEN_KEY = 'ai_gateway_token'
const WEEK = 7 * 24 * 3600
const DEMO_EMAIL = 'admin@modexa.test'

function b64url(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value))
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function adminToken(email: string): string {
  const claims = { sub: 'usr_admin', email, exp: Math.floor(Date.now() / 1000) + WEEK }
  return `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url(claims)}.bW9jaw`
}

function tokenExpired(token: string): boolean {
  try {
    const part = token.split('.')[1]!.replace(/-/g, '+').replace(/_/g, '/')
    const claims = JSON.parse(atob(part)) as { exp?: number }
    return !claims.exp || claims.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
const ok = (data: unknown) => json(200, { data, error: null })
const fail = (status: number, code: string, message: string) => json(status, { data: null, error: { code, message } })

function isResponse(v: unknown): v is FixtureResponse {
  return typeof v === 'object' && v !== null && '$status' in v
}

function reply(value: unknown): Response {
  if (!isResponse(value)) return ok(value)
  if (!value.$contentType) return json(value.$status, value.$body)
  return new Response(String(value.$body), { status: value.$status, headers: { 'Content-Type': value.$contentType, ...value.$headers } })
}

function parseBody(text: string): Record<string, unknown> {
  try {
    return JSON.parse(text || '{}') as Record<string, unknown>
  } catch {
    return {}
  }
}

let rows: Fixtures | null = null

function handle(method: string, url: URL, auth: string | null, body: string): Response {
  const path = url.pathname
  if (path === '/api/v1/rum/vitals') return new Response(null, { status: 204 })
  if (method === 'POST' && path === '/api/v1/auth/login') {
    const email = parseBody(body).email
    return ok({ access_token: adminToken(typeof email === 'string' && email ? email : DEMO_EMAIL), token_type: 'Bearer', expires_in: WEEK })
  }
  if (!/^Bearer .+/.test(auth ?? '')) return fail(401, 'UNAUTHORIZED', 'login required')
  rows ??= adminFixtures()
  const exact = `${method} ${path}${url.search}`
  const key = exact in rows ? exact : `${method} ${path}`
  if (key in rows) return reply(rows[key])
  console.warn(`[mock] no fixture: ${exact}`)
  if (method === 'GET') return fail(404, 'NOT_FOUND', 'no mock data for this request')
  return fail(501, 'MOCK_READ_ONLY', 'Mock mode: changes are not saved')
}

const isApi = (url: URL) => url.origin === location.origin && /^\/(api|v1)\//.test(url.pathname)

const realFetch = window.fetch.bind(window)
window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const request = input instanceof Request ? input : null
  const url = new URL(request ? request.url : String(input), location.href)
  if (!isApi(url)) return realFetch(input, init)
  const method = (init?.method ?? request?.method ?? 'GET').toUpperCase()
  const auth = new Headers(init?.headers ?? request?.headers).get('Authorization')
  const body = typeof init?.body === 'string' ? init.body : request ? await request.clone().text() : ''
  return handle(method, url, auth, body)
}

// Web-vitals reports go nowhere in the prototype.
const realBeacon = navigator.sendBeacon?.bind(navigator)
if (realBeacon) navigator.sendBeacon = (url, data) => isApi(new URL(String(url), location.href)) || realBeacon(url, data)

// Sign in the demo admin unless a live session is already stored.
try {
  const stored = localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY)
  if (!stored || tokenExpired(stored)) {
    sessionStorage.removeItem(TOKEN_KEY)
    localStorage.setItem(TOKEN_KEY, adminToken(DEMO_EMAIL))
  }
} catch {
  // Storage blocked: the login page still accepts any email and password.
}
