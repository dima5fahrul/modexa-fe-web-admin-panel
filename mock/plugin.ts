// `npm run dev:mock` (vite --mode mock): answers /api/v1 from fixtures instead of the gateway, so the
// admin panel can be browsed without a backend. `npm run build:mock` (mockBuild below) bakes the same
// mock into a static build instead (mock/browser/install.ts); the normal build carries none of it.
// Log in with any email and password: the token is a platform admin token (no customer_id).
import type { IncomingMessage, ServerResponse } from 'node:http'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'
import type { FixtureResponse, Fixtures } from '../tests/visual/mockApi.ts'
import { adminFixtures } from './fixtures.ts'

const b64url = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url')

function adminToken(email: string): string {
  const claims = { sub: 'usr_admin', email, exp: Math.floor(Date.now() / 1000) + 7 * 24 * 3600 }
  return `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url(claims)}.bW9jaw`
}

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  let raw = ''
  for await (const chunk of req) raw += String(chunk)
  try {
    return JSON.parse(raw || '{}') as Record<string, unknown>
  } catch {
    return {}
  }
}

function send(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}
const ok = (res: ServerResponse, data: unknown) => send(res, 200, { data, error: null })
const fail = (res: ServerResponse, status: number, code: string, message: string) => send(res, status, { data: null, error: { code, message } })

function isResponse(v: unknown): v is FixtureResponse {
  return typeof v === 'object' && v !== null && '$status' in v
}

function reply(res: ServerResponse, value: unknown): void {
  if (!isResponse(value)) return ok(res, value)
  if (!value.$contentType) return send(res, value.$status, value.$body)
  res.statusCode = value.$status
  res.setHeader('Content-Type', value.$contentType)
  for (const [name, v] of Object.entries(value.$headers ?? {})) res.setHeader(name, v)
  res.end(String(value.$body))
}

export function mockApi(): Plugin {
  let rows: Fixtures | null = null
  return {
    name: 'modexa-mock-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://mock.local')
        const path = url.pathname
        if (!path.startsWith('/api/') && !path.startsWith('/v1/')) return next()
        const method = req.method ?? 'GET'
        if (path === '/api/v1/rum/vitals') return void res.writeHead(204).end()
        if (method === 'POST' && path === '/api/v1/auth/login') {
          const body = await readJson(req)
          const email = typeof body.email === 'string' && body.email ? body.email : 'admin@modexa.test'
          return ok(res, { access_token: adminToken(email), token_type: 'Bearer', expires_in: 7 * 24 * 3600 })
        }
        if (!/^Bearer .+/.test(req.headers.authorization ?? '')) return fail(res, 401, 'UNAUTHORIZED', 'login required')
        rows ??= adminFixtures()
        const exact = `${method} ${path}${url.search}`
        const key = exact in rows ? exact : `${method} ${path}`
        if (key in rows) return reply(res, rows[key])
        server.config.logger.warn(`[mock] no fixture: ${exact}`, { timestamp: true })
        if (method === 'GET') return fail(res, 404, 'NOT_FOUND', 'no mock data for this request')
        return fail(res, 501, 'MOCK_READ_ONLY', 'Mock mode: changes are not saved')
      })
    },
  }
}

// `npm run build:mock`: the page loads mock/browser/install.ts before the app, and the fixture files'
// imports of tests/visual/mockApi.ts (node:fs) resolve to its browser twin.
export function mockBuild(): Plugin {
  const browserApi = fileURLToPath(new URL('./browser/visualApi.ts', import.meta.url))
  return {
    name: 'modexa-mock-build',
    apply: 'build',
    enforce: 'pre',
    resolveId(source, importer) {
      return importer && /(^|\/)mockApi(\.ts)?$/.test(source) ? browserApi : null
    },
    transformIndexHtml: {
      order: 'pre',
      handler: () => [{ tag: 'script', attrs: { type: 'module', src: '/mock/browser/install.ts' }, injectTo: 'head' }],
    },
  }
}
