# Admin Panel Modexa AI (Svelte) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menulis ulang CMS admin platform dari prototype React menjadi aplikasi Vite + Svelte 5 + TypeScript terpisah di repo ini, dengan tampilan dan perilaku yang sama persis.

**Architecture:** Fondasi (shared, bootstrap, tooling, harness visual) disalin dari portal user lalu disesuaikan. SPA `sv-router` dengan base `/`. Clean architecture per fitur (`domain` / `data` / `application` / `ui`) yang dicek dependency-cruiser. Data server lewat `createApiResource` (TanStack Query). Paritas dibuktikan harness Playwright yang membandingkan prototype dan admin panel pada fixture yang sama.

**Tech Stack:** sama persis dengan `package.json` portal user (Svelte 5.61, Vite 8, TypeScript ~6.0, sv-router 0.20, @tanstack/svelte-query 6, Vitest + @testing-library/svelte + jsdom, Playwright 1.66.0 tepat, pixelmatch, pngjs, oxlint, svelte-check, dependency-cruiser, web-vitals, vite-plugin-compression2).

**Spec:** `docs/superpowers/specs/2026-12-14-svelte-admin-panel-design.md`

Singkatan: `P:` = `../dashboard/src/` (prototype React, commit `14b38d0`, hanya dibaca). `U:` = `../modexa-fe-web-user-dashboard/` (portal user, commit `64dec03`, hanya dibaca, sumber salinan).

## Global Constraints

- Sumber kebenaran tampilan dan perilaku: `P:` commit `14b38d0`. Kalau plan dan prototype berbeda soal yang terlihat admin, ikuti prototype, kecuali deviasi di spec bagian 8.
- Rute (base `/` di dev dan build): `/login`, `/`, `/observability`, `/models/providers`, `/models/catalog`, `/models/budgets-limits`, `/models/smart-routing`, `/users`, `/organizations`, `/prompt-repository`, `/skills-repository`, `/settings`, `/mcp-gateway`, `/:slug` (ModulePage). Dialihkan ke `/` (replace): `/models/routing-rules`, `/models/complexity-router`, `/models/pricing-overrides`, `/governance`, `/governance/*`, `/plugins`, `/adaptive-routing`, `/webhooks`, `/guardrails`, `/alerting`, dan path tak dikenal dengan lebih dari satu segmen.
- Akses: hanya token admin platform (`isPlatformAdminToken`, payload tanpa `customer_id`). Login akun customer ditolak dan tokennya tidak disimpan. Token customer yang tersimpan dihapus lalu diarahkan ke `/login`.
- Env (saat build): `VITE_USER_PORTAL_URL` (opsional, garis miring di akhir dibuang; footer sidebar membuka nilai ini, tautan "Daftar" membuka `{nilai}/register`; keduanya disembunyikan kalau kosong), `VITE_API_URL` (opsional, web-vitals). Tidak ada `VITE_ADMIN_PANEL_URL`.
- Key storage sama dengan prototype: `ai_gateway_token`, `ai_gateway_theme`, `ai_gateway_lang`, `ai_gateway_sidebar_expanded`, `ai_gateway_sidebar_collapsed`. Semua akses storage dibungkus try/catch.
- Cache dan web-vitals sama dengan portal user (`SHARED_PATHS` 15 000 ms, mutasi menandai semua query basi, `app: "dashboard"`).
- Dev server port **5176** (`strictPort`), proxy `/api` dan `/v1` ke `http://localhost:8080`.
- CSS disalin byte-identik dari `P:`, diimpor di modul Svelte padanan modul React yang mengimpornya. Dilarang `<style>` scoped untuk CSS salinan. CSS salinan dikecualikan dari batas 500 baris (R12).
- Markup, teks, dan ARIA sama dengan padanan React. Teks hanya lewat `t()`/`ui()`/`label()`/`feedback()`. Teks baru hanya untuk penolakan akun customer (ID dan EN).
- Layer: aturan `.dependency-cruiser.cjs` dari `U:` apa adanya. Svelte 5 idiomatis (`$derived` untuk nilai turunan, `$effect` hanya untuk side effect keluar).
- GET yang di prototype dijalankan saat halaman dibuka memakai `createApiResource` (satu per path). `apiGet` langsung hanya untuk muat ulang setelah aksi, seperti `api.get` di handler prototype.
- Setiap file kode di bawah 500 baris. Pesan commit bahasa Indonesia, pendek, tanpa `Co-Authored-By`.

## Review Focus

1. **Token customer di storage** (sisa sesi lama, atau login customer di tab lain): rute mana pun menghapus token dan pindah ke `/login` sekali, tanpa loop dan tanpa menampilkan halaman admin. Tes di Task 3.
2. **Gateway mengembalikan `null` untuk daftar** (slice nil Go): halaman menampilkan state kosong, bukan crash. Tes di Task 6 (`countStatuses(null)`) dan kasus paritas `providers-empty` di Task 8.
3. **`/api/v1/me/config` gagal:** shell tetap tampil tanpa submenu Smart Routing, dan `/models/smart-routing` dialihkan ke `/`. Tes di Task 4 dan Task 11.
4. **Storage diblokir** untuk key sidebar: shell tetap bisa dibuka dan submenu tetap bisa dibuka-tutup. Tes di Task 4.
5. **Refresh di deep link produksi** (`/models/catalog` di image nginx): `index.html` dikembalikan dan halaman yang benar terbuka. Tes di Task 18.

---

### Task 1: Fondasi dari portal user

**Files:**
- Salin dari `U:` lalu sesuaikan: `package.json`, `package-lock.json`, `vite.config.ts`, `vitest.config.ts`, `svelte.config.js`, `tsconfig*.json`, `index.html`, `.oxlintrc.json`, `.dependency-cruiser.cjs`, `.gitignore`, `.dockerignore`, `public/`, `src/assets/`, `src/shared/**`, `src/app/{main.ts,bootstrap.ts,App.svelte,App.css,index.css,Placeholder.svelte,smoke.test.ts}`, `tests/depcruise/`, `src/vite-env.d.ts` (kalau ada)
- Create: `src/app/routes.ts` (sementara), `src/shared/routing/guards.ts` (diganti di Task 3)
- Jangan disalin: `src/features/**`, `mock/`, `tests/visual/`, `scripts/`, `Dockerfile`, `nginx.conf`, `.gitlab-ci.yml`, `README.md`, `docs/`, `src/app/cssOrder.test.ts` (dibuat ulang di Task 4)

**Interfaces:**
- Produces: semua ekspor `U:src/shared/**` tanpa perubahan nama (antara lain `createApiResource`, `apiGet`/`apiPost`/`apiPatch`/`apiDelete`, `ApiError`, `session`, `locale`, `theme`, `navigate`, `searchParam`, `createListPager`, `paginate`, `pageResetter`, `parseTags`, `isPlatformAdminToken`, komponen `shared/ui`).
- Produces: `src/shared/application/debounced.svelte.ts` berisi `debounced<T>(get: () => T, delay = 300): { readonly value: T }` (salin dari `U:src/features/usage/application/debounced.svelte.ts`).
- Produces: `userPortalUrl(): string` di `src/shared/data/env.ts` = `(import.meta.env.VITE_USER_PORTAL_URL ?? "").replace(/\/+$/, "")`.

- [ ] **Step 1:** Salin file di atas. Ubah `package.json` (`name: "modexa-fe-web-admin-panel"`, hapus skrip yang belum punya berkasnya: `dev:mock`, `test:visual`, `test:smoke`, `perf:budget`), `vite.config.ts` (`base: '/'` untuk serve dan build, port 5176, buang blok mode mock), `tsconfig.node.json` (buang `mock/**/*.ts`), tipe env (`VITE_USER_PORTAL_URL` menggantikan `VITE_ADMIN_PANEL_URL`).
- [ ] **Step 2:** Tes gagal `src/shared/data/env.test.ts`: dengan `vi.stubEnv("VITE_USER_PORTAL_URL", "https://p.test/app//")` → `userPortalUrl() === "https://p.test/app"`; tanpa env → `""`. `npx vitest run src/shared/data/env.test.ts` → FAIL.
- [ ] **Step 3:** Buat `env.ts`. `routes.ts` sementara: `/login` → `Placeholder`, grup `/` dengan `hooks.beforeLoad: requireAuth` dan `"/": Placeholder`. Hapus dari `shared` hanya yang membuat build atau lint gagal karena mengacu fitur portal; sisanya dibersihkan di Task 18.
- [ ] **Step 4:** `npm ci && npm run lint && npm test && npm run build` → semua sukses. `npm run dev` lalu buka `http://localhost:5176/` tanpa token → pindah ke `/login`.
- [ ] **Step 5:** Commit `Fondasi dari portal user`.

### Task 2: Harness paritas visual

**Files:**
- Salin dari `U:tests/visual/`: `playwright.config.ts`, `personas.ts`, `mockApi.ts`, `compare.ts`, `normalize.ts`, `normalize.test.ts`, `parity.spec.ts`, `tsconfig.json`, `README.md`, `fixtures/common.json`, `fixtures/admin.json`
- Create: `tests/visual/cases.ts` (baru, kosong kecuali kasus login), `tests/visual/adminFixtures.ts`
- Modify: `package.json` (skrip `test:visual`, `lint` ikut `tsc -p tests/visual/tsconfig.json`)

**Interfaces:**
- Produces: tipe `VisualCase` dan helper `mockApi`, `respond`, `apiError`, `sse`, `prepare`, `tokenFor` dengan signature sama seperti `U:`. Persona yang dipakai: `anon`, `admin`, dan `member` (hanya untuk kasus penolakan).
- `playwright.config.ts`: dua `webServer`: prototype (`npm run dev -- --port 5173 --strictPort`, `cwd` `PROTOTYPE_DIR ?? ../dashboard`) dan admin panel (`npx vite --port 5176 --strictPort` dengan `env: { VITE_USER_PORTAL_URL: "http://portal.test" }`). Tidak ada server ketiga.
- `normalize.ts`: tambahkan penyamaan `href` untuk tautan ke portal: `href="http://portal.test"` ↔ `href="/me"` dan `href="http://portal.test/register"` ↔ `href="/register"`.
- `adminFixtures.ts` mengekspor `adminBase: Fixtures` = profil admin dan `GET /api/v1/me/config` dengan `smart_routing_module: true`. Fixture per halaman ditambah di task halamannya.

- [ ] **Step 1:** Tes gagal di `normalize.test.ts`: `normalize('<a href="http://portal.test/register">')` sama dengan `normalize('<a href="/register">')`; `href="http://portal.test"` sama dengan `href="/me"`. `npx vitest run tests/visual/normalize.test.ts` → FAIL.
- [ ] **Step 2:** Sesuaikan `normalize.ts`, lalu → PASS.
- [ ] **Step 3:** Kasus `{ name: "login", path: "/login", persona: "anon", ready: "form", full: true }`. `npm run test:visual -- -g login` → FAIL (masih Placeholder), diff PNG dan DOM muncul di `test-results/`.
- [ ] **Step 4:** Commit `Harness paritas visual`.

### Resep tugas fitur (Task 3 sampai Task 17)

1. **Tes gagal:** unit test logika murni yang disebut per tugas, dan kasus paritas di `tests/visual/cases.ts` beserta fixture-nya (fixture per fitur di `tests/visual/<fitur>Fixtures.ts`, dibuat dari tipe di sumber). `npx vitest run src/features/<x>` dan `npm run test:visual -- -g <x>` → FAIL.
2. **Implementasi:** `domain/` → `data/` (repository di atas `apiGet`/`apiPost`/`apiPatch`/`apiDelete`) → `application/` → `ui/` (markup sama dengan sumber) → `index.ts` → rute lazy di `src/app/routes.ts` (`() => import(...)`, aturan `pages-only-lazy-from-routes`).
3. **Verifikasi:** unit test PASS, paritas PASS, `npm run lint` dan `npm run build` bersih.
4. **Commit** dengan pesan yang disebut per tugas.

Kasus `full: true` = matriks 1440/390 × terang/gelap × ID/EN. Semua kasus memakai persona `admin` kecuali disebut lain.

### Task 3: Login admin dan guard

- Sumber: `U:src/features/auth/` (login saja), `P:pages/LoginPage.tsx`, `LoginPage.css`, `P:lib/RequireAdmin.tsx`.
- Target: `src/features/auth/{domain,data,application,ui}`, `src/shared/routing/guards.ts`, `src/shared/i18n` (dua kunci baru).
- Interfaces:
  - `login(email: string, password: string, remember: boolean): Promise<{ token: string }>` (POST `/api/v1/auth/login`, salin dari `U:`).
  - `signInAdmin(email: string, password: string, remember: boolean): Promise<"ok" | "not-admin">` di `application/auth.ts`: kalau `isPlatformAdminToken(token)` → `session.signIn(token, remember)` dan `"ok"`; kalau tidak → token dibuang (tidak pernah ditulis ke storage), `"not-admin"`.
  - `requireAdmin(): void` di `guards.ts` (hook `beforeLoad` grup `/`): tanpa token → `throw navigate("/login", { replace: true })`; token ada tapi bukan admin → `session.signOut()` lalu lempar navigasi yang sama. Menggantikan `requireAuth`.
  - Kunci i18n `auth.login.notAdmin` (ID: "Akun ini bukan admin platform. Masuk lewat portal user.", EN: "This account is not a platform admin. Sign in on the user portal.") dan `auth.login.openPortal` (ID: "Buka portal user", EN: "Open the user portal").
  - LoginPage: sukses → `navigate("/")`. `"not-admin"` → pesan `auth.login.notAdmin` di tempat error login prototype, ditambah tautan `auth.login.openPortal` ke `userPortalUrl()` kalau tidak kosong. Tautan "Daftar" (`auth.register.link`) → `${userPortalUrl()}/register`, seluruh `<p class="auth-switch-copy">` disembunyikan kalau env kosong.
- Unit test: `signInAdmin` dengan token tanpa `customer_id` → `"ok"` dan `localStorage.ai_gateway_token` terisi; dengan `customer_id` → `"not-admin"` dan kedua storage kosong; `requireAdmin` dengan token customer tersimpan → melempar navigasi ke `/login` dan `getToken() === null` (Review Focus 1); panggilan kedua tanpa token → melempar navigasi yang sama (tidak ada loop). LoginPage: error `AUTH_INVALID_CREDENTIALS` tampil lewat `feedback`; env kosong → teks `auth.register.link` tidak ada di DOM.
- Paritas: `login` (full), `login-error` (setelah submit gagal).
- Commit: `Login admin dan guard`.

### Task 4: Shell admin

- Sumber: `P:layout/AppLayout.tsx` (cabang admin: `NAV_GROUPS`, `ICONS`, `SUBMODULE_LINKS`, `DISABLED_PATHS`, `isPathDisabled`, expanded/collapsed, `pageName`, footer), `P:data/modules.ts`, `U:src/features/shell/`, `AppLayout.css`, `App.css`, `admin.css`.
- Target: `src/features/shell/`, `src/features/modules/domain/modules.ts` (salin `P:data/modules.ts`, diekspor lewat `src/features/modules/index.ts`), `src/app/cssOrder.test.ts`.
- Interfaces (`src/features/shell/navigation.ts`, murni):
  - `NAV_GROUPS`, `SUBMODULE_LINKS`, `ICONS`, `DISABLED_PATHS` (nilai disalin dari sumber), `isPathDisabled(path: string, smartModule: boolean): boolean`.
  - `adminNav(smartModule: boolean): { title: TranslationKey; items: { slug: string; title: UiMessage | "home"; icon: IconName; to: string; sublinks: { to: string; label: UiMessage }[] | null }[] }[]`: grup tanpa item yang tersisa dibuang, item dengan path di `DISABLED_PATHS` dibuang, sublink disaring `isPathDisabled`.
  - `defaultExpanded(slug: string, pathname: string): boolean` (= `pathname.startsWith("/" + slug + "/")`), `pageNameFor(pathname: string): { key: "nav.overview" | "nav.workspace" } | { label: UiMessage }`.
  - `application/sidebar.svelte.ts`: `sidebar` dengan `collapsed`, `isExpanded(slug, pathname)`, `toggle(slug, pathname)` (kalau collapsed: buka sidebar dan set expanded true, seperti `toggleExpanded`), `setCollapsed(v)`; dibaca dari dan ditulis ke `ai_gateway_sidebar_expanded` (JSON) dan `ai_gateway_sidebar_collapsed` (`"1"`/`"0"`).
  - Footer sidebar: tautan "Open user dashboard (preview)" (ikon `home`, class `app-collapse-toggle`) ke `userPortalUrl()`, hanya kalau tidak kosong. Footer halaman: Observability dan Settings. Logout seperti `U:`. Config dari `createApiResource<MeConfig>(() => "/api/v1/me/config")`, `smart_routing_module ?? false`.
- Unit test: `adminNav(false)` tidak berisi `/models/smart-routing`, `/plugins`, `/governance`, `/guardrails`, `/alerting`, `/webhooks`, `/adaptive-routing`; `adminNav(true)` berisi `/models/smart-routing` di sublink `models`; grup `nav.section.governance` hilang seluruhnya; `pageNameFor("/")` → `nav.overview`, `pageNameFor("/models/catalog")` → label `"Model Catalog"`, `pageNameFor("/edge-control")` → judul modul, `pageNameFor("/nope")` → `nav.workspace`; `defaultExpanded("models", "/models/catalog") === true`. Sidebar dengan `localStorage` yang melempar error → `toggle("models", "/")` tetap membalik nilai (Review Focus 4). Config 500 → item Smart Routing tidak ada (Review Focus 3). `cssOrder.test.ts`: urutan impor CSS entry sama dengan `P:main.tsx` + `P:App.tsx` + `P:layout/AppLayout.tsx`.
- Paritas (konten halaman di-mask): `shell` (full, di `/`), `shell-collapsed`, `shell-models-open` (`/models/catalog`), `shell-models-closed` (klik toggle Models), `shell-smart-off` (config `smart_routing_module:false`), `shell-mobile-open` (390).
- Commit: `Shell admin`.

### Task 5: Modul placeholder dan pengalihan rute

- Sumber: `P:pages/ModulePage.tsx`, `P:App.tsx` (daftar `Navigate`).
- Target: `src/features/modules/ui/ModulePage.svelte`, `src/app/routes.ts`.
- Interfaces: `moduleFor(slug: string): Module | undefined` di `features/modules/domain/modules.ts`. `routes.ts`: setiap path di Global Constraints yang dialihkan memakai hook `redirectHome()` (`throw navigate("/", { replace: true })`) di `guards.ts`; `/:slug` → `ModulePage`; `*` → `redirectHome`.
- Unit test: `moduleFor("edge-control")?.title === "Edge Control"`; `moduleFor("nope") === undefined`. Tes rute (`src/app/routes.test.ts`, render App dengan token admin): `/governance/roles` → path akhir `/`; `/foo/bar` → `/`; `/edge-control` tetap.
- Paritas: `module-edge-control`, `module-models` (`/models`), `module-unknown` (`/nope`, teks `module.notFound`).
- Commit: `Modul placeholder dan pengalihan rute`.

### Task 6: Beranda (`/`)

- Sumber: `P:pages/HomePage.tsx`, `HomePage.css`.
- Target: `src/features/home/`.
- Logika murni ke `domain/home.ts`: `PERIODS` (nilai sama), `countStatuses(records: { status: string }[] | null, activeStatus = "active"): { total: number; active: number }`, `countBudgets(records: unknown[] | null): { total: number; active: number }`, `rangeFor(period: "24h" | "7d" | "30d", now: Date): { from: string; to: string }`, `homeError(err: unknown): string` (padanan `errorMessage`). Penanganan `PromiseSettledResult` (gagal → `null`) tetap di `application/`.
- Unit test: `countStatuses(null)` → `{total:0, active:0}` (Review Focus 2); `countStatuses([{status:"active"},{status:"disabled"}])` → `{total:2, active:1}`; `countBudgets([1,2])` → `{total:2, active:2}`; `rangeFor("24h", new Date("2026-12-10T09:00:00Z")).from === "2026-12-09T09:00:00.000Z"`; `rangeFor("30d", …).to === "2026-12-10T09:00:00.000Z"`; `homeError(new TypeError())` → `"Could not connect. Try again."`; `homeError(new SyntaxError())` → `"The service is unavailable. Try again later."`.
- Paritas: `home` (full), `home-7d` (ganti periode), `home-partial` (`/api/v1/budgets` 500, kartu lain tetap tampil), `home-error` (summary 500).
- Commit: `Halaman beranda admin`.

### Task 7: Observability (`/observability`)

- Sumber: `P:pages/ObservabilityPage.tsx`.
- Target: `src/features/observability/`.
- Logika murni: `defaultRange(now: Date): { from: string; to: string }` (nilai `datetime-local` waktu lokal, padanan `defaultFrom`/`defaultTo`), `summaryPath(from: string, to: string): string` (ubah ke ISO dan `encodeURIComponent` seperti sumber).
- Unit test: `defaultRange(now).to.length === 16`; `from` tepat 7 hari sebelum `to` menurut jam dinding; `summaryPath` memuat `from=` dan `to=` ter-encode.
- Paritas: `observability` (full), `observability-empty` (semua angka 0), `observability-error`.
- Commit: `Halaman observability`.

### Task 8: Model Providers (`/models/providers`)

- Sumber: `P:pages/ProvidersPage.tsx`.
- Target: `src/features/providers/` (halaman, modal tambah/edit, modal ganti API key, konfirmasi hapus sebagai komponen terpisah).
- Logika murni: `PROVIDER_TYPES`, `CONNECTION_ERRORS` (nilai sama), `connectionMessage(code: string): UiMessage | null` (`null` kalau kode tidak dikenal; pemanggil memakai `feedback(code)` seperti sumber).
- Unit test: `connectionMessage("PROVIDER_API_KEY_INVALID")` sama dengan entri sumber; `connectionMessage("X")` → `null`; repository `testConnection` mengirim POST `/api/v1/providers/test-connection` dengan body dari form.
- Paritas: `providers` (full), `providers-empty` (`GET /api/v1/providers` → `null`, Review Focus 2), `providers-add` (modal tambah terbuka, Select Type terbuka), `providers-test-fail` (`PROVIDER_TYPE_MISMATCH_ANTHROPIC`), `providers-edit`, `providers-delete`.
- Commit: `Halaman model providers`.

### Task 9: Model Catalog (`/models/catalog`)

- Sumber: `P:pages/ModelCatalogPage.tsx`, `P:lib/modelCatalog.ts`.
- Target: `src/features/model-catalog/`. `domain/modelCatalog.ts` = salinan `P:lib/modelCatalog.ts` apa adanya. Paging klien `createListPager`, pencarian `debounced`.
- Unit test: `normalizeDecimalInput("1,5.3a") === "1.53"`; `parsePrice("")` → `{ok:true, value:null}`; `parsePrice("-1")` → error `negative`; `parsePrice("1.23456")` → `decimals`; `parsePrice("0,15")` → `0.15`; `parseContextWindow("200.000")` → `200000`; `parseContextWindow("0")` → `zero`; `filterModels` dengan query `"200"` menemukan model `context_window: 200000`, `"0.15"` menemukan harga `0.15`, `"$3"` menemukan harga `3.5`; `sortByName(…, "asc")` menaruh `"Model 2"` sebelum `"Model 10"`.
- Paritas: `catalog` (full), `catalog-search`, `catalog-page2`, `catalog-edit` (modal harga), `catalog-sync` (hasil sinkronisasi), `catalog-no-providers` (tautan "Go to Model Providers").
- Commit: `Halaman model catalog`.

### Task 10: Budgets & Limits (`/models/budgets-limits`)

- Sumber: `P:pages/BudgetsPage.tsx`.
- Target: `src/features/budgets/` (daftar, form, pemakaian per budget sebagai komponen terpisah).
- Logika murni: `UI_SCOPES`, `apiScope(s: string): string`, `checkLimit(limitType: string, input: string): LimitErr | null`, `shortID(id: string): string`, format nilai limit per tipe (padanan baris 174 sumber).
- Unit test: `checkLimit("cost", "")` → `"Enter a value."`; `"-1"` → `"Value must not be negative."`; `"2,5"` → `null`; `checkLimit("token", "1.5M")` → `null`; `"abc"` → `"Enter a valid number, for example 2.5"`; `"0"` → `"Value must be greater than 0."`; `checkLimit("cost", "0.00001")` → `"Value must be greater than 0."`; `checkLimit("cost", "2000000000000")` → `"Value is too large."`; `apiScope("customer") === "user"`; `shortID("0123456789") === "01234567"`.
- Paritas: `budgets` (full), `budgets-form-error` (limit tidak valid), `budgets-scope-select` (SearchMultiSelect terbuka), `budgets-page2`, `budgets-empty`.
- Commit: `Halaman budgets dan limits`.

### Task 11: Smart Routing admin (`/models/smart-routing`)

- Sumber: `P:pages/SmartRoutingGate.tsx`, `P:pages/SmartRoutingPage.tsx`, `smart.css`, `U:src/shared/domain/smart.ts`.
- Target: `src/features/smart-routing/`. Gate: config dimuat → `smart_routing_module` false atau config gagal → `navigate("/", { replace: true })`; sedang dimuat → `SkeletonPage kind="list"`. Halaman dipecah per bagian (Settings, Tiers, Classes, Reference phrases, Try a prompt) dan modal (tier, class, phrase, hapus).
- Logika murni: tidak ada yang baru di luar `shared/domain/smart.ts`. Unit test gate: config `{smart_routing_module:false}` → navigasi ke `/`; config 500 → navigasi ke `/` (Review Focus 3).
- Paritas: `smart-admin` (full), `smart-admin-tier-modal`, `smart-admin-class-modal`, `smart-admin-reindex` (notice setelah simpan dengan reindex), `smart-admin-test` (hasil "Try a prompt").
- Commit: `Halaman smart routing admin`.

### Task 12: Users (`/users`)

- Sumber: `P:pages/UsersPage.tsx`, `P:lib/SimpleCrudPage.tsx`.
- Target: `src/features/users/`. `SimpleCrudPage` jadi `ui/SimpleCrudPage.svelte` di fitur ini (hanya dipakai Users), kolom dan aksi baris lewat snippet.
- Logika murni: `parseBalanceAmount(raw: string): number | null` (`null` kalau tidak finite atau 0).
- Unit test: `parseBalanceAmount("0")` → `null`; `"abc"` → `null`; `"-5"` → `-5`; `"12.5"` → `12.5`. Saldo: POST `/api/v1/users/{id}/balance` dengan `{ amount_usd, note }`, `note` kosong tidak dikirim.
- Paritas: `users` (full), `users-invite` (form undangan), `users-balance` (modal saldo), `users-balance-error` (amount 0).
- Commit: `Halaman users`.

### Task 13: Companies (`/organizations`)

- Sumber: `P:pages/OrganizationsPage.tsx`, `U:src/shared/domain/org.ts`, `U:src/shared/ui/Async.svelte`.
- Target: `src/features/organizations/`.
- Logika murni: `PAGE_SIZE = 20`, `orgsPath(offset: number): string` (`/api/v1/organizations?limit=20&offset=${offset}`), `validateTopup(amount: string, reference: string): UiMessage | null` (`"Enter an amount other than zero."` atau `"Enter the transfer or invoice reference."`).
- Unit test: `orgsPath(40)` → `"/api/v1/organizations?limit=20&offset=40"`; `validateTopup("0", "INV-1")` → pesan amount; `validateTopup("10", "  ")` → pesan referensi; `validateTopup("10", "INV-1")` → `null`.
- Paritas: `organizations` (full), `organizations-page2`, `organizations-balance`, `organizations-toggle` (konfirmasi status).
- Commit: `Halaman companies`.

### Task 14: Prompt dan Skill Library (`/prompt-repository`, `/skills-repository`)

- Sumber: `P:components/LibraryManager.tsx`, `P:pages/PromptRepositoryPage.tsx`, `P:pages/SkillsRepositoryPage.tsx`, `library.css`, `U:src/shared/ui/SourceLine.svelte`.
- Target: `src/features/library/` (satu halaman, `kind` dari path; form, riwayat versi, dan konfirmasi sebagai komponen terpisah). Daftar customer (`/api/v1/customers`) hanya dimuat untuk admin platform, seperti sumber.
- Logika murni: `COPY` (nilai sama), `filterItems(items, needle)` (salin cara sumber menyaring), `libraryKind(pathname: string): "prompts" | "skills"`.
- Unit test: `libraryKind("/skills-repository") === "skills"`; `filterItems` menemukan item lewat tag dan nama; needle kosong → semua.
- Paritas: `prompt-repo` (full), `skill-repo` (full), `prompt-repo-form` (modal tambah, Select scope terbuka), `prompt-repo-history` (riwayat versi), `prompt-repo-delete`, `skill-repo-empty`.
- Commit: `Halaman prompt dan skill library`.

### Task 15: Settings (`/settings`)

- Sumber: `P:pages/SettingsPage.tsx`.
- Target: `src/features/settings/`.
- Unit test: repository `saveSettings` mengirim PATCH `/api/v1/settings` dengan field form (cek method dan body sama dengan sumber).
- Paritas: `settings` (full), `settings-saved`, `settings-error`.
- Commit: `Halaman settings`.

### Task 16: MCP Gateway, bagian 1 (halaman, Catalog, Servers)

- Sumber: `P:pages/MCPGatewayPage.tsx` baris 1-494 (`errText`, `TierBadge`, `CatalogTab`, `AddServerModal`, `healthBadge`, `ServersTab`, `ConnectModal`, `ToolsModal`, `FilterModal`), `mcp.css`.
- Target: `src/features/mcp-gateway/` (satu file per komponen sumber; tab aktif dari state halaman seperti sumber).
- Logika murni: `errText(err: unknown, feedback: (v: string) => string, fallback: string): string`, `healthKind(h: string): "healthy" | "unhealthy" | "unknown"`.
- Unit test: `errText(new ApiError("MCP_X", "boom", 400), (v) => "F:" + v, "fb") === "F:MCP_X: boom"`; error lain → `"fb"`; `healthKind("degraded") === "unknown"`.
- Paritas: `mcp-catalog` (full), `mcp-add-server`, `mcp-servers`, `mcp-connect`, `mcp-tools`, `mcp-filter`.
- Commit: `Halaman MCP gateway: catalog dan servers`.

### Task 17: MCP Gateway, bagian 2 (Sessions, Virtual, Settings)

- Sumber: `P:pages/MCPGatewayPage.tsx` baris 495-678 (`SessionsTab`, `VirtualTab`, `SettingsTab`).
- Target: `src/features/mcp-gateway/ui/{SessionsTab,VirtualTab,SettingsTab}.svelte`.
- Unit test: tidak ada logika murni baru. Repository: revoke memanggil DELETE `/api/v1/mcp-sessions/{id}`, reconnect memanggil POST `/api/v1/mcp-sessions/{id}/reconnect`.
- Paritas: `mcp-sessions` (full), `mcp-sessions-revoke`, `mcp-virtual`, `mcp-settings`, `mcp-settings-readonly` (`can_manage:false`).
- Commit: `Halaman MCP gateway: sessions, virtual, settings`.

### Task 18: Mode mock, deploy, README, dan penerimaan akhir

**Files:**
- Create: `mock/fixtures.ts`, `mock/plugin.ts` (salin pola `U:mock/`, tabel dari fixture admin `tests/visual/*Fixtures.ts`; login dengan email apa saja → token admin), `Dockerfile` (`ARG VITE_USER_PORTAL_URL`, `ARG VITE_API_URL`; dist ke `/usr/share/nginx/html`), `nginx.conf` (SPA di `/`: `/assets/` setahun immutable, ikon sebulan, `location /` `no-cache` dengan `try_files $uri $uri/ /index.html`), `.gitlab-ci.yml`, `scripts/perf-budget.mjs`, `scripts/deep-link-check.sh` (port 8090), `tests/visual/routes.smoke.ts`, `tests/visual/smoke.config.ts`, `.env.example` (`VITE_USER_PORTAL_URL=`, `VITE_API_URL=`), `README.md`
- Modify: `package.json` (skrip `dev:mock`, `perf:budget`, `test:smoke`), `vite.config.ts` (mode mock), `tsconfig.node.json` (`mock/**/*.ts`), `.dependency-cruiser.cjs` (aturan `no-orphans` untuk `src/`)

- [ ] **Step 1: Tes gagal.** `deep-link-check.sh`: build dan jalankan image di port 8090; `curl -s localhost:8090/models/catalog` berisi `<div id="root">` (Review Focus 5); `curl -sI localhost:8090/assets/<file>.js` → `Cache-Control: public, max-age=31536000, immutable`; `curl -sI localhost:8090/` → `Cache-Control: no-cache`. Jalankan sebelum Dockerfile ada → FAIL.
- [ ] **Step 2:** Tulis Dockerfile, `nginx.conf`, CI. Skrip → PASS. `routes.smoke.ts`: semua rute di Global Constraints dibuka di build produksi dengan API di-mock, tanpa error konsol.
- [ ] **Step 3:** Aktifkan `no-orphans`, hapus modul `shared` salinan yang tidak dipakai fitur admin (misalnya bagian khusus `/me`), sampai `npm run lint` bersih.
- [ ] **Step 4:** Mode mock: `npm run dev:mock` → login dengan email apa saja membuka semua halaman tanpa request yang tidak punya fixture.
- [ ] **Step 5:** README bahasa Indonesia: jalan lokal (port 5176, proxy gateway), mode mock, env, deploy di root domain sendiri beserta contoh blok proxy depan yang meneruskan `/api/` dan `/v1/` ke gateway (gateway tanpa CORS), struktur folder dan aturan layer, cara `test:visual`.
- [ ] **Step 6: Penerimaan.** Berurutan, semua harus lolos: `npm run lint`, `npm test`, `npm run build`, `npm run perf:budget` (100 KB), `npm run test:visual` (semua kasus), `bash scripts/deep-link-check.sh`, `npm run test:smoke`. Lalu smoke manual melawan gateway lokal: buat akun admin platform langsung di database lokal (baris `users` dengan `customer_id` NULL), login, buka setiap rute, tambah provider lalu hapus, logout; login akun customer → ditolak dengan pesan `auth.login.notAdmin`. Catat hasil di body commit.
- [ ] **Step 7:** Commit `Mode mock, deploy, README, dan penerimaan akhir`.
