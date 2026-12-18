# Modexa Admin Panel

Panel admin platform Modexa (Svelte 5 + Vite). Port dari CMS admin di prototype React repo `dashboard`
(sumber kebenaran tampilan dan perilaku). Tersaji di root (`/`) domainnya sendiri, terpisah dari portal user.
Hanya token admin platform (akun tanpa `customer_id`) yang bisa masuk; login akun customer ditolak.

## Jalan lokal

Butuh Node 22 dan gateway Modexa di `http://localhost:8080`.

```sh
(cd ../gateway && docker compose up -d)   # gateway lokal
npm ci
npm run dev                               # http://localhost:5176
```

Dev server berjalan di port **5176** (`strictPort`; prototype React di 5173, portal user di 5174 dan 5175).
Request `/api` dan `/v1` diteruskan (proxy) ke gateway `localhost:8080`, lihat `vite.config.ts`.

Akun admin platform adalah baris `users` dengan `customer_id` NULL di database gateway (password bcrypt).

### Tanpa gateway (data mock)

```sh
npm run dev:mock                          # http://localhost:5176, API dijawab dari fixture
```

Login dengan email dan password apa saja: hasilnya selalu token admin platform. Datanya diambil dari
fixture tes visual (`tests/visual/*Fixtures.ts`, digabung di `mock/fixtures.ts`). Perubahan data (tambah
provider, simpan setelan) tidak disimpan: mock menjawab `501 MOCK_READ_ONLY`. Endpoint tanpa fixture
dicatat di terminal (`[mock] no fixture: ...`). Build biasa (`npm run build`) tidak membawa mock ini.

### Prototipe di Vercel (build mock)

```sh
npm run build:mock                        # dist/ statis, API dijawab di browser dari fixture yang sama
```

`https://modexa-admin-panel.vercel.app` dibangun dengan `build:mock` (lihat `vercel.json`): tidak ada
gateway, tidak ada request ke server asli. `mock/plugin.ts` (`mockBuild`) memuat `mock/browser/install.ts`
sebelum aplikasi. File itu mengganti `fetch` untuk `/api` dan `/v1`, lalu langsung memasang sesi admin demo
(`admin@modexa.test`), jadi pengunjung tidak perlu login. Setelah Keluar, email dan password apa saja bisa
dipakai. Setiap push ke `main` di GitHub langsung di-deploy.

## Env

Dibaca Vite **saat build** (bukan saat container jalan). Salin `.env.example` ke `.env.local` kalau perlu.

| Variabel | Fungsi |
| --- | --- |
| `VITE_USER_PORTAL_URL` | Opsional. Origin portal user (garis miring di akhir dibuang). Footer sidebar membuka nilai ini, tautan "Daftar" di login membuka `{nilai}/register`. Kosong = keduanya disembunyikan. |
| `VITE_API_URL` | Opsional. Origin gateway untuk laporan web-vitals (`POST {VITE_API_URL}/api/v1/rum/vitals`). Kosong = origin yang sama. |

Jangan commit nilai rahasia. `.env.example` hanya berisi kunci kosong.

## Skrip

| Perintah | Isi |
| --- | --- |
| `npm run dev` / `npm run dev:mock` | Dev server di 5176, ke gateway lokal / ke fixture |
| `npm run lint` | oxlint, aturan layer dan `no-orphans` (dependency-cruiser), typecheck tes visual, config, dan mock |
| `npm test` | Vitest (unit dan komponen) |
| `npm run build` | svelte-check lalu build ke `dist/` dengan base `/` |
| `npm run preview` | Sajikan `dist/` di `http://localhost:4173` |
| `npm run perf:budget` | Ukuran chunk; gagal kalau JS first-load > 100 KB gzip (`BUDGET_KB`) |
| `npm run test:visual` | Paritas visual melawan prototype (lihat di bawah) |
| `npm run test:smoke` | Semua rute build produksi di Chromium, API di-mock |

## Deploy di root domain sendiri

Image dua tahap: `node:22-alpine` build, lalu `nginx:1.27-alpine` menyajikan `dist/` di
`/usr/share/nginx/html` dengan `nginx.conf`:

- `/assets/*` (nama ber-hash): `Cache-Control: public, max-age=31536000, immutable`.
- Ikon/logo: cache sebulan. `index.html`: `no-cache`, jadi deploy baru langsung terpakai.
- Semua rute SPA (`/models/catalog`, `/mcp-gateway`, ...) jatuh ke `index.html`, jadi refresh di deep link aman.
- `gzip_static` menyajikan file `.gz` yang dibuat saat build.

```sh
docker build \
  --build-arg VITE_USER_PORTAL_URL=https://modexa.linkit360.ai/app \
  --build-arg VITE_API_URL= \
  -t modexa-admin-panel .
docker run -d -p 8090:80 modexa-admin-panel     # http://localhost:8090/
```

### Proxy depan (wajib)

Gateway tidak punya CORS, jadi admin panel memanggil API dari origin yang sama. Proxy depan domain admin
harus meneruskan `/api/` dan `/v1/` ke gateway dan sisanya ke container ini, seperti blok
`modexa.linkit360.ai` di `gateway/deploy/nginx-modexa.linkit360.ai.conf`. Contoh:

```nginx
upstream modexa_gateway { server 127.0.0.1:8080; keepalive 32; }
upstream modexa_admin   { server 127.0.0.1:8090; keepalive 8; }

server {
    listen 443 ssl http2;
    server_name admin.modexa.example;
    # ssl_certificate ...; ssl_certificate_key ...;

    location /api/ {
        proxy_pass http://modexa_gateway;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 120s;
    }

    location /v1/ {
        proxy_pass http://modexa_gateway;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_buffering off;          # streaming jawaban model
        proxy_read_timeout 300s;
    }

    location / {
        proxy_pass http://modexa_admin;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
    }
}
```

CI (`.gitlab-ci.yml`): job `test` (lint, test, build, perf:budget) dan `smoke` (semua rute build
produksi lewat `vite preview`) di setiap push; job `build` di branch `dev` membangun dan mendorong
image ke `$CI_REGISTRY_IMAGE`, dengan `VITE_USER_PORTAL_URL`/`VITE_API_URL` dari variabel CI/CD
lewat `--build-arg`.

### Cek deploy lokal

```sh
scripts/deep-link-check.sh --keep   # build image, jalankan di :8090, cek deep link, cache, gzip
npm run test:smoke                  # semua rute lewat nginx di :8090
docker rm -f admin-panel-test
```

Tanpa `--keep` container langsung dihapus setelah cek.

## Struktur folder dan aturan layer

```
src/
  app/          bootstrap, App.svelte, routes.ts (setiap halaman di-lazy-load di sini saja)
  features/<x>/ satu folder per fitur: ui/, application/, domain/, data/, index.ts
  shared/       data (HTTP, cache, storage), domain, i18n, routing, theme, ui
mock/           mode mock untuk dev server
tests/visual/   harness paritas visual dan smoke build
```

Aturan (dicek `npm run lint` lewat dependency-cruiser):

- `ui` tidak mengimpor `data/`; `application` tidak mengimpor `ui`; `data` tidak mengimpor `application`/`ui`.
- `domain` murni: tidak mengimpor `svelte`, file `.svelte`, `data`, `application`, atau `ui`.
- `shared` tidak mengimpor `features`. Fitur lain hanya diakses lewat `features/<x>/index.ts`.
- Halaman hanya diimpor sebagai `() => import(...)` dari `src/app/routes.ts`.
- `no-orphans`: modul yang tidak diimpor siapa pun (tes tidak dihitung) harus dihapus.
- Path API yang dibaca lebih dari satu fitur ada di `src/shared/data/apiPaths.ts` (dijaga `apiPaths.test.ts`).
- CSS disalin byte-per-byte dari prototype dan diimpor di modul padanan, tanpa `<style>` scoped.
- Teks UI hanya lewat `t()` / `ui()` / `label()` / `feedback()` dari `shared/i18n`.

## Tes visual

Membandingkan setiap halaman dengan prototype React (markup `#root` dan screenshot). Prototype di 5173
dan admin panel di 5176 dijalankan Playwright. Butuh checkout repo `dashboard` di sebelah repo ini
(atau `PROTOTYPE_DIR`).

```sh
(cd ../dashboard && npm ci)          # sekali
npx playwright install chromium      # sekali
npm run test:visual                  # semua kasus
npm run test:visual -- -g providers  # kasus yang namanya cocok
```

### Menambah kasus visual

1. Fixture halaman ditulis di `tests/visual/<fitur>Fixtures.ts`, mulai dari `adminBase`
   (`tests/visual/adminFixtures.ts`: profil admin dan `/api/v1/me/config` dari `fixtures/admin.json`), misalnya
   `export const fooFixtures: Fixtures = { ...adminBase, 'GET /api/v1/foo': [...] }`.
2. Tambah entri di `tests/visual/cases.ts` (`name`, `path`, `persona: 'admin'`, `ready`, `overrides`,
   opsional `act`, `mask`, `full`).
3. Kalau halamannya baru, gabungkan fixture-nya juga di `mock/fixtures.ts` dan tambahkan rutenya di
   `tests/visual/routes.smoke.ts`.

Request tanpa fixture membuat kasus gagal. Tes visual tidak dijalankan di CI karena runner tidak punya
checkout prototype. Detail: `tests/visual/README.md`.

Versi `@playwright/test` di `package.json` (dipin persis, 1.66.0) dan tag image CI `mcr.microsoft.com/playwright:v1.66.0-noble` di `.gitlab-ci.yml` harus selalu dinaikkan bersamaan.
