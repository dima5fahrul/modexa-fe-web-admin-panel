import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from '@playwright/test'

// Visual parity: every case opens the React prototype (5173) and this admin panel (5176) side by side
// and compares screenshots and #root markup. See README.md.
// PROTOTYPE_DIR is relative to the repo root (or absolute); webServer cwd would otherwise resolve against this folder.
const repoRoot = fileURLToPath(new URL('../..', import.meta.url))
const prototypeDir = resolve(repoRoot, process.env.PROTOTYPE_DIR ?? '../dashboard')

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  outputDir: '../../test-results',
  fullyParallel: true,
  reporter: [['list']],
  timeout: 60_000,
  use: { browserName: 'chromium', deviceScaleFactor: 1 },
  webServer: [
    {
      command: 'npm run dev -- --port 5173 --strictPort',
      cwd: prototypeDir,
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    {
      // Portal links point at VITE_USER_PORTAL_URL; normalize.ts maps them back to the prototype's paths.
      command: 'npx vite --port 5176 --strictPort',
      cwd: repoRoot,
      env: { VITE_USER_PORTAL_URL: 'http://portal.test' },
      url: 'http://localhost:5176',
      // Never reuse: a plain `npm run dev` on 5176 lacks VITE_USER_PORTAL_URL and would show false link diffs.
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
})
