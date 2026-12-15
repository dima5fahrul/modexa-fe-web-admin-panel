# Desain: Admin Panel Modexa AI di Vite + Svelte 5 + TypeScript

Tanggal: 2026-12-14
Repo: `modexa-fe-web-admin-panel` (frontend terpisah dari `modexa-fe-web-user-dashboard`)
Sumber kebenaran perilaku dan tampilan: repo `dashboard` (prototype React) commit `14b38d0` (branch `main`).
Sumber kode yang dipakai ulang: repo `modexa-fe-web-user-dashboard` commit `64dec03` (branch `main`).

## 1. Intent dan alasan

Repo `dashboard` adalah prototype React yang nantinya dihapus. Modexa AI memisahkan frontend user dan admin
menjadi dua repo. Portal user (`/me/*`, login, register) sudah selesai di `modexa-fe-web-user-dashboard`.
Repo ini adalah versi final **CMS admin platform** dari prototype: semua halaman yang bisa dibuka admin
platform di prototype, ditulis ulang dengan stack dan arsitektur yang sama dengan portal user, tampilannya
sama persis. Diputuskan user: frontend terpisah di repo ini, berjalan di domain sendiri, terpisah dari portal user.

## 2. Goals

1. **Paritas rute admin.** Rute yang bisa dibuka admin platform di prototype ada dengan URL yang sama
   (base `/`, karena admin panel punya domain sendiri):

   | Rute | Halaman prototype |
   |---|---|
   | `/login` | `LoginPage` |
   | `/` | `HomePage` |
   | `/observability` | `ObservabilityPage` |
   | `/models/providers` | `ProvidersPage` |
   | `/models/catalog` | `ModelCatalogPage` (+ `lib/modelCatalog.ts`) |
   | `/models/budgets-limits` | `BudgetsPage` |
   | `/models/smart-routing` | `SmartRoutingGate` → `SmartRoutingPage` (versi admin) |
   | `/users` | `UsersPage` (+ `lib/SimpleCrudPage.tsx`) |
   | `/organizations` | `OrganizationsPage` |
   | `/prompt-repository` | `PromptRepositoryPage` → `LibraryManager` kind prompts |
   | `/skills-repository` | `SkillsRepositoryPage` → `LibraryManager` kind skills |
   | `/settings` | `SettingsPage` |
   | `/mcp-gateway` | `MCPGatewayPage` |
   | `/:slug` | `ModulePage` (placeholder "belum tersedia" dari `data/modules.ts`, misalnya `/models`, `/edge-control`, `/cluster-config`) |

   Rute yang di prototype dialihkan ke `/` tetap dialihkan ke `/`: `/models/routing-rules`,
   `/models/complexity-router`, `/models/pricing-overrides`, `/governance` dan semua `/governance/*`,
   `/plugins`, `/adaptive-routing`, `/webhooks`, `/guardrails`, `/alerting`.
2. **Paritas tampilan.** Untuk data yang sama, setiap rute di atas tidak bisa dibedakan secara visual dari
   prototype: struktur elemen dan nama class sama, CSS sama, aset sama, teks ID/EN sama, tema terang/gelap,
   sidebar collapse, submenu Models, dan layar sempit (menu mobile).
3. **Paritas perilaku.** Semua perilaku yang terlihat admin ikut dipindah, termasuk:
   - Navigasi admin: `NAV_GROUPS`, `SUBMODULE_LINKS` (submenu Models), ikon, `DISABLED_PATHS`, dan menu
     Smart Routing yang hanya muncul kalau `GET /api/v1/me/config` melaporkan `smart_routing_module` aktif
     (`isPathDisabled`). Rute `/models/smart-routing` dialihkan ke `/` kalau modul mati (`SmartRoutingGate`).
   - "Ingat saya", event `storage` lintas tab, redirect ke `/login` tanpa token, dan key storage
     `ai_gateway_token`, `ai_gateway_theme`, `ai_gateway_lang`: sama dengan portal user.
   - Setiap halaman jadi chunk terpisah yang dimuat saat rutenya pertama dibuka. Login dan shell ada di bundle awal.
   - Web-vitals ke `POST {VITE_API_URL}/api/v1/rum/vitals` dengan `app: "dashboard"` (gateway hanya
     menerima `dashboard` dan `landing`, backend tidak diubah).
4. **Kontrak backend sama.** Endpoint yang dipakai halaman admin di prototype, dengan envelope
   `{"data","error"}` yang sama. Daftarnya (dari kode prototype): `/api/v1/auth/login`, `/api/v1/me/config`,
   `/api/v1/me/profile`, `/api/v1/observability/summary`, `/api/v1/providers*`, `/api/v1/models*`,
   `/api/v1/budgets*`, `/api/v1/smart-routing/*`, `/api/v1/users*`, `/api/v1/organizations*`,
   `/api/v1/customers`, `/api/v1/prompts*`, `/api/v1/skills*`, `/api/v1/settings`, `/api/v1/mcp-catalog`,
   `/api/v1/mcp-servers*`, `/api/v1/mcp-sessions*`, `/api/v1/mcp-settings`, `/api/v1/virtual-mcps`.
   Tidak ada perubahan di gateway.
5. **Arsitektur sama dengan portal user** (bagian 6), dengan aturan dependensi yang dicek otomatis.

## 3. Non-goals

- **16 halaman yang ada di prototype tapi tidak bisa dibuka** (tidak diimpor di `App.tsx`, menunya
  disembunyikan sejak keputusan owner 2026-11-17, dan gateway mematikan modulnya lewat `FEATURE_*`):
  `AccessProfilesPage`, `AlertingPage`, `AuditLogsPage`, `BillingPage`, `BusinessUnitsPage`,
  `ComplexityRouterPage`, `CustomersPage`, `GuardrailsPage`, `PluginsPage`, `PricingOverridesPage`,
  `ProjectsPage`, `RolesPage`, `RoutingRulesPage`, `TeamsPage`, `VirtualKeysPage`, `WebhooksPage`, beserta
  `components/RowActions.tsx` yang hanya dipakai halaman-halaman itu. Keputusan saya (belum dijawab user,
  mengikuti aturan "prototype menang"): tidak dibuat. Ditambahkan nanti bersamaan dengan gateway
  menyalakan modulnya.
- Halaman user `/me/*` dan `/register`. Itu milik portal user.
- Perubahan backend, termasuk CORS gateway dan konfigurasi nginx depan di repo `gateway`.
- Desain ulang tampilan, fitur baru, Tailwind, atau `<style>` scoped (diputuskan user: CSS manual dulu).
- Paket bersama atau monorepo antara admin panel dan portal user (lihat bagian 5).
- Pindah dari token di `localStorage` ke cookie httpOnly.
- SSR atau SvelteKit.

## 4. Anti-goals (gagal walau secara teknis jalan)

- Ada perbedaan visual yang terlihat di rute mana pun dibanding prototype, kecuali deviasi yang tercatat di bagian 8.
- Ada rute, teks, atau data yang dikarang dan tidak ada di prototype, kecuali deviasi di bagian 8.
- Akun customer (token dengan `customer_id`) bisa melihat halaman admin mana pun.
- Komponen UI memanggil `fetch` atau `localStorage` langsung, melewati layer data.
- Pola React disalin mentah (rantai `$effect` yang meniru `useEffect` untuk data turunan).
- Admin panel bergantung pada kode di repo portal user saat build (impor lintas repo, symlink, submodule).

## 5. Approaches

### 5.1 Stack, routing, state (diputuskan user: "arsitektur sama")

Sama persis dengan portal user: Svelte 5.61.x, Vite 8.x, TypeScript ~6.0, `sv-router` 0.20.x yang dibungkus
di `src/shared/routing/`, runes untuk state lokal, `.svelte.ts` untuk state global, TanStack Query
(`@tanstack/svelte-query` v6) untuk data server lewat pembungkus `createApiResource`, dengan semantik cache
sama seperti prototype (`SHARED_PATHS` 15 detik, setiap mutasi menandai semua query basi). CSS manual,
disalin byte-identik dari prototype dan diimpor global.

### 5.2 Cara memakai ulang kode portal user (keputusan saya)

| Opsi | Trade-off | Status |
|---|---|---|
| A. Salin kode bersama dari portal user ke repo ini (`shared/*`, shell, auth login, harness tes visual, tooling), lalu sesuaikan | Dua repo benar-benar mandiri, sesuai permintaan "FE terpisah". Kode bersama terduplikasi, perbaikan di satu repo harus diulang di repo lain | **Dipilih** |
| B. Paket npm bersama (`@modexa/fe-shared`) atau monorepo workspace | Satu sumber untuk kode bersama, tapi butuh registry atau penggabungan repo, dan setiap perubahan bersama menyentuh dua aplikasi | Ditolak: bertentangan dengan dua repo terpisah, dan kedua repo belum punya remote |
| C. Git submodule berisi kode bersama | Satu sumber tanpa registry, tapi alur kerja submodule rawan salah versi dan CI lebih rumit | Ditolak |
| D. Port ulang semuanya dari React tanpa melihat portal user | Tidak ada duplikasi warisan, tapi mengulang pekerjaan yang sudah teruji (Select, Modal, shell, i18n, harness) | Ditolak |

Yang disalin dari portal user (lalu dibuang bagian yang khusus `/me`):
`src/shared/{domain,data,i18n,theme,routing,ui,application}`, `src/app/*` (bootstrap, App, routes,
cssOrder test), fitur `auth` (hanya login) dan `shell`, `tests/visual` (harness, normalizer, compare,
personas), `tests/depcruise`, `.dependency-cruiser.cjs`, `.oxlintrc.json`, konfigurasi TS/Vite/Vitest,
`scripts/perf-budget.mjs`, `scripts/deep-link-check.sh`, `Dockerfile`, `nginx.conf`, `.gitlab-ci.yml`,
`.env.example`, `mock/` (mode `dev:mock`). i18n portal user sudah berisi seluruh `messages.ts` prototype
termasuk teks admin.

## 6. Arsitektur

Clean architecture per fitur, sama dengan portal user. Aturan: `ui → application → domain`, `data`
mengakses luar (HTTP, storage) untuk `application`, `domain` murni.

```
src/
  app/                 bootstrap, App.svelte, routes.ts (rute + redirect), QueryClient, CSS global berurutan
  shared/              disalin dari portal user (domain, data, i18n, theme, routing, ui, application)
  features/
    auth/              /login (hanya login, tanpa register/aktivasi), penolakan akun non-admin
    shell/             AppLayout mode admin: NAV_GROUPS, SUBMODULE_LINKS, modules, DISABLED_PATHS,
                       breadcrumb modul aktif, menu mobile, tautan ke portal user
    modules/           data/modules.ts prototype dan ModulePage (placeholder /:slug)
    home/              /
    observability/     /observability
    providers/         /models/providers
    model-catalog/     /models/catalog
    budgets/           /models/budgets-limits
    smart-routing/     /models/smart-routing (gate + halaman admin)
    users/             /users (SimpleCrudPage menjadi komponen di fitur ini atau shared/ui)
    organizations/     /organizations
    library/           /prompt-repository dan /skills-repository (LibraryManager, dua konfigurasi)
    settings/          /settings
    mcp-gateway/       /mcp-gateway (dipecah per tab supaya tiap file di bawah 500 baris)
```

Isi setiap fitur sama dengan portal user: `domain/`, `data/` (repository), `application/`
(`createApiResource` dan state `.svelte.ts`), `ui/`, `index.ts` sebagai API publik. Aturan
dependency-cruiser portal user dipakai apa adanya (ui tidak ke data, domain murni, shared tidak ke
features, impor lintas fitur hanya lewat `index.ts`, halaman hanya dimuat lazy dari `routes.ts`).

Pemetaan hook prototype: `useMe` → `createApiResource`, `usePagination` → `createListPager`/`pageResetter`,
`useDebouncedValue` → helper debounce di `shared`, `useTranslation`/`useTheme` → state `.svelte.ts` yang
sudah ada di portal user.

## 7. Paritas tampilan: cara kerja

- **CSS disalin byte-identik** dari prototype dan diimpor global dengan urutan yang menghasilkan cascade
  sama: `index.css`, `App.css`, `AppLayout.css`, `LoginPage.css`, `admin.css`, `HomePage.css`, `user.css`
  (dibawa `OrganizationsPage` lewat `Async` dari `UserBits`), `smart.css`, `mcp.css`, `library.css`, serta
  CSS komponen (`Pagination`, `SearchMultiSelect`, `SegmentedTabs`, `Select`, `Skeleton`). Aturan R12 portal
  user berlaku: CSS salinan prototype dikecualikan dari batas 500 baris. Urutan impor dijaga tes
  `cssOrder.test.ts`.
- **Markup sama:** setiap komponen Svelte menghasilkan pohon elemen, class, atribut `data-*`, dan ARIA yang
  sama dengan komponen React padanannya.
- **Aset:** `public/` dan `src/assets/` disalin.

## 8. Akses admin dan hubungan dengan portal user (keputusan saya, deviasi dari prototype)

Prototype menjalankan CMS admin dan portal user dalam satu aplikasi. Di sini keduanya terpisah domain, tanpa
serah-terima token (keputusan user sebelumnya). Akibatnya:

- **Admin platform** = token tanpa `customer_id` (`isPlatformAdminToken`, sama seperti prototype).
- **Login akun customer ditolak.** Prototype mengarahkan customer ke `/me`. Di sini `/me` tidak ada, jadi
  setelah `POST /api/v1/auth/login` berhasil tapi tokennya punya `customer_id`, token **tidak disimpan** dan
  form login menampilkan pesan error (teks baru, ID dan EN) bahwa akun ini bukan admin platform dan harus
  masuk lewat portal user, dengan tautan ke `VITE_USER_PORTAL_URL` kalau diisi.
- **Guard rute:** semua rute selain `/login` butuh token admin. Token customer yang sudah tersimpan (misalnya
  dari versi lama) dihapus dan diarahkan ke `/login`, menggantikan `RequireAdmin` yang di prototype
  mengarahkan ke `/me`.
- **Tautan di footer sidebar** "Open user dashboard (preview)" (prototype: ke `/me`) membuka
  `VITE_USER_PORTAL_URL`. Kalau env kosong, tautan disembunyikan. Admin login sendiri di portal.
- **Tautan "Daftar" di halaman login** (prototype: ke `/register`) membuka `{VITE_USER_PORTAL_URL}/register`,
  dan disembunyikan kalau env kosong.
- Shell mode admin di prototype tidak punya tombol "Percakapan baru" dan chip profil (keduanya hanya muncul
  di `/me/*`), jadi tidak ada yang perlu dialihkan di sana.
- **Path yang tidak dikenal dengan lebih dari satu segmen** (misalnya `/foo/bar`): di prototype tidak cocok
  dengan rute mana pun sehingga halaman kosong. Di sini dialihkan ke `/`.
- Logout, tema, dan bahasa tidak terbagi dengan portal user.

Tes visual menjalankan admin panel dengan `VITE_USER_PORTAL_URL` terisi, sehingga tautan di footer sidebar
dan tautan "Daftar" tampil seperti di prototype. Perbedaan nilai `href` tautan-tautan itu dinormalisasi.
Penolakan login customer tidak punya padanan di prototype, jadi diuji dengan unit test dan smoke, bukan
tes paritas.

## 9. Build, deploy, dan tooling

- Skrip npm sama dengan portal user: `dev`, `dev:mock`, `build`, `lint`, `test`, `test:visual`,
  `test:smoke`, `preview`, `perf:budget`.
- Dev server di port **5176** (prototype 5173, portal user 5174, dan 5175 sudah dipakai server kedua di
  harness tes visual portal user, jadi tidak boleh bentrok), proxy `/api` dan `/v1` ke
  `http://localhost:8080`. `dev:mock` menjawab API dari fixture admin.
- `base` adalah `/` di dev maupun build.
- Env saat build: `VITE_USER_PORTAL_URL` (opsional), `VITE_API_URL` (opsional, untuk web-vitals). Docker
  menerimanya sebagai `ARG`.
- `nginx.conf` menyajikan SPA di `/` dengan cache yang sama seperti portal user (aset hash satu tahun,
  ikon sebulan, `index.html` `no-cache`).
- **Syarat infrastruktur:** gateway tidak punya CORS, jadi admin panel harus memanggil API dari origin yang
  sama. Proxy depan untuk domain admin wajib meneruskan `/api/` dan `/v1/` ke gateway, seperti blok
  `modexa.linkit360.ai` di `gateway/deploy/nginx-modexa.linkit360.ai.conf`. Contoh blok ditulis di README
  repo ini, file di repo `gateway` tidak diubah.
- `.gitlab-ci.yml`: job test (`npm ci`, lint, test, build, perf) dan job image di branch `dev`.
- Anggaran performa first-load JS 100 KB gzip, sama dengan portal user.
- Semua file kode di bawah 500 baris. README berbahasa Indonesia.

## 10. Verifikasi

1. **Unit test (Vitest), TDD:** domain tiap fitur (misalnya `modelCatalog`, filter dan format budgets,
   status MCP), guard admin dan penolakan login customer, navigasi admin (`isPathDisabled`, submenu, modul
   aktif), repository tiap fitur.
2. **Paritas visual (Playwright), kriteria penerimaan utama:** prototype (5173) dan admin panel (5176)
   berdampingan, semua `/api/**` dijawab fixture yang sama dengan persona admin platform. Setiap rute di
   lebar 1440 dan 390, terang dan gelap, ID dan EN, ditambah state penting: modal tambah/edit terbuka
   (provider, model, budget, tier/class smart routing, user, organisasi, MCP server), Select terbuka, state
   kosong, error API, sidebar collapse, submenu Models terbuka, Smart Routing mati dan nyala. Selisih piksel
   maksimal 0,1%.
3. **Smoke end-to-end** melawan gateway lokal: login admin platform (akun dibuat langsung di database lokal,
   gateway tidak punya bootstrap admin), buka setiap rute, satu aksi tulis (tambah provider lalu hapus), logout.
   Ditambah: login akun customer ditolak.
4. **Statis:** `svelte-check` 0 error, oxlint 0, dependency-cruiser 0 pelanggaran, build sukses,
   `perf:budget` lolos, `deep-link-check.sh` dan smoke semua rute di image nginx.

## 11. Yang diserahkan ke builder

- Cara memecah `MCPGatewayPage` (678 baris), `SmartRoutingPage` (428 baris), `ModelCatalogPage`,
  `ProvidersPage`, `BudgetsPage`, dan `LibraryManager` menjadi komponen di bawah 500 baris.
- Apakah `SimpleCrudPage` jadi komponen generik di `shared/ui` atau tinggal di fitur `users`.
- Apakah `Async` (dari `UserBits`) masuk `shared/ui` (portal user sudah punya `Async.svelte`).
- Query key dan `staleTime` per query, selama setara dengan cache prototype.
- Cara membuat fixture admin (dari tipe di prototype atau rekaman gateway lokal).
- Urutan pengerjaan fitur.
- Bunyi persis teks penolakan akun customer (ID dan EN).
