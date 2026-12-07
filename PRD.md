# Product Requirements Document (PRD): Ruang Undangan

**Versi:** 1.0  
**Tanggal:** 6 Desember 2026  
**Repositori:** `digital_invitations`  

---

## 1. Ringkasan Produk (Product Overview)

**Ruang Undangan** adalah aplikasi web undangan digital berbasis SaaS/multi-tenant ringan. Aplikasi ini memungkinkan pemilik acara (*owner*) membuat draf undangan, memilih template, mengisi detail acara, melakukan pratinjau, lalu menerbitkan undangan pada alamat unik (`slug`) berbasis subdomain atau path URL. Tamu dapat membuka undangan yang sudah terbit dan mengirim konfirmasi kehadiran (RSVP) tanpa perlu membuat akun. Superadmin mengelola ketersediaan dan tampilan template secara terpusat.

### Arsitektur & Stack Teknologi
| Lapisan | Teknologi | Peran |
| --- | --- | --- |
| **Frontend** | Nuxt 4, Vue 3, TypeScript, Tailwind CSS v4, shadcn-vue | SSR/SPA modular (`app/modules/*`), komponen UI `shadcn-vue` (`app/components/ui/`), pratinjau & halaman publik |
| **Backend API** | Bun, Express 5, TypeScript, Zod 4 | REST API modular (`src/server.ts`, `src/modules/*`), validasi skema, middleware autentikasi & origin |
| **Database Utama** | PostgreSQL, Drizzle ORM, Drizzle Kit | Penyimpanan akun, template, undangan, RSVP, dan relasi (`src/db/schema.ts`) |
| **Cache & Sesi** | Redis | Penyimpanan token sesi (cookie HTTP-only) dan rate limiting (`src/lib/redis.ts`) |
| **Pengujian** | Bun Test (`bun test tests/unit`) | Unit test backend dan frontend (`tests/unit/`) |

### Struktur Arsitektur Backend (`src/`)
Backend mengadopsi pola arsitektur modular (*feature-based modules*) dengan pemisahan tanggung jawab yang jelas:
- `src/server.ts`: Entry point server Express, global middleware, mounting `/api`, error handler, dan startup koneksi Redis/PostgreSQL + seeding.
- `src/config/`: Konfigurasi environment (`env.ts`).
- `src/db/`: Koneksi Drizzle PostgreSQL (`index.ts`) serta definisi tabel dan relasi (`schema.ts`).
- `src/lib/`: Utilitas inti seperti klien Redis (`redis.ts`), `HttpError` & `handleControllerError` (`httpError.ts`), dan validator bersama (`validation.ts`).
- `src/middleware/`: Guard autentikasi (`auth.ts`), proteksi CSRF/Origin (`origin.ts`), rate limiter Redis (`rateLimiter.ts`), dan error handler (`error.ts`).
- `src/modules/<fitur>/`: Modul `auth`, `templates`, `invitations`, dan `public`, masing-masing terdiri dari:
  - `*.schema.ts` — Skema validasi Zod dan tipe TypeScript hasil inferensi (`z.infer`).
  - `*.service.ts` — Class service (`static async` methods) untuk logika bisnis dan query database.
  - `*.controller.ts` — Handler request/response Express dan pemetaan error melalui `handleControllerError`.
  - `*.routes.ts` — Definisi Express `Router` beserta middleware per endpoint.
- `src/scripts/seed.ts`: Script seeding template bawaan dan akun superadmin (`bun run db:seed`).

---

## 2. Target Pengguna & Peran (User Personas & Roles)

1. **Superadmin**
   - **Definisi:** Akun pengelola sistem yang dibuat otomatis saat startup jika `ADMIN_EMAIL` dan `ADMIN_PASSWORD` dikonfigurasi pada environment.
   - **Tujuan:** Mengatur katalog template (nama, layout, warna aksen, dan status aktif/nonaktif) yang dapat dipilih oleh pemilik undangan.
2. **Pemilik Undangan (Owner)**
   - **Definisi:** Pengguna terdaftar yang membuat dan mengelola satu atau lebih undangan digital.
   - **Tujuan:** Membuat draf undangan, memilih template aktif, mengisi data pasangan & acara, memeriksa tampilan lewat pratinjau, menerbitkan undangan, membagikan tautan unik, dan memantau daftar RSVP tamu.
3. **Tamu (Guest)**
   - **Definisi:** Pengunjung publik yang menerima tautan undangan.
   - **Tujuan:** Membuka halaman undangan tanpa login, melihat informasi acara (tanggal, lokasi, peta, cerita, foto), dan mengirimkan RSVP.

---

## 3. Alur Pengguna Utama (Core User Flows)

### 3.1. Autentikasi Pemilik & Admin
1. Pengguna membuka dashboard (`/`), lalu memilih daftar atau masuk menggunakan email dan kata sandi.
2. Backend memvalidasi kredensial (atau membuat akun baru saat registrasi) dengan rate limit per email.
3. Jika berhasil, backend membuat token sesi acak 32-byte (hex 64 karakter), menyimpannya di Redis dengan masa berlaku 7 hari, dan mengirimkan cookie `session` (`httpOnly`, `sameSite: 'lax'`).
4. Frontend memuat peran pengguna melalui `GET /api/me` untuk menampilkan workspace **Pemilik Undangan** atau tab tambahan **Pengelolaan Template** (khusus Superadmin).

### 3.2. Pembuatan hingga Publikasi Undangan
1. Pemilik memilih **Buat undangan** di dashboard.
2. Pemilik memilih salah satu template aktif, mengisi nama pasangan, `slug` alamat unik, serta opsional URL foto, tanggal acara, lokasi, tautan peta, dan cerita.
3. Pemilik menyimpan draf (`POST /api/invitations` atau `PATCH /api/invitations/:id`).
4. Pemilik membuka halaman pratinjau privat (`/preview/:id`) untuk meninjau tampilan sebelum dibagikan.
5. Setelah **tanggal** dan **lokasi** terisi dan tersimpan, pemilik menekan **Publikasikan** (`POST /api/invitations/:id/publish`).
6. Setelah terbit (`published = true`), `slug` dikunci secara permanen agar tautan yang sudah dibagikan tidak berubah, sementara detail acara lain masih dapat diperbarui.

### 3.3. Akses Undangan Publik & Pengiriman RSVP
1. Tamu membuka tautan undangan:
   - **Lokal (`localhost`):** `/i/<slug>`
   - **Produksi:** `https://<slug>.<APP_DOMAIN>`
2. Nuxt menentukan tampilan berdasarkan hostname/path (`resolveInvitationView`), lalu mengambil data undangan terbit dari `GET /api/public/:slug`.
3. Tamu mengisi formulir RSVP (nama tamu, status kehadiran hadir/tidak hadir, dan jumlah tamu jika hadir) lalu mengirim ke `POST /api/public/:slug/rsvps`.
4. Pemilik dapat melihat daftar RSVP terbaru pada undangan miliknya melalui dashboard (`GET /api/invitations/:id/rsvps`).

---

## 4. Persyaratan Fungsional (Functional Requirements)

### FR-1: Autentikasi & Manajemen Sesi
- Registrasi dan login menggunakan email (maks. 254 karakter, dinormalisasi ke huruf kecil) dan kata sandi (8–128 karakter untuk akun biasa; 12–128 karakter untuk kredensial `ADMIN_PASSWORD` saat seeding).
- Kata sandi di-hash menggunakan `Bun.password.hash`.
- Pembatasan percobaan autentikasi (rate limit): maksimal **10 permintaan per 60 detik** per email (`auth:<email>`).
- Logout menghapus sesi dari Redis dan membersihkan cookie `session`.

### FR-2: Manajemen Template (Superadmin & Owner)
- Sistem menyediakan 2 template bawaan saat startup (*seeding*):
  1. **Kebun Senja** (`layout: 'garden'`, `accent: '#52644b'`)
  2. **Surat Klasik** (`layout: 'classic'`, `accent: '#855243'`)
- Superadmin dapat melihat semua template, membuat template baru, dan mengubah template yang ada:
  - `name`: 2–80 karakter (unik).
  - `layout`: pilihan `'garden'` atau `'classic'`.
  - `accent`: kode warna hex 6 digit (`#RRGGBB`).
  - `active`: boolean (menentukan apakah template muncul di pilihan editor).
- Pemilik undangan hanya dapat memilih template dengan `active = true` saat membuat undangan baru atau mengganti template.
- **Aturan kompatibilitas:** Template yang dinonaktifkan oleh Superadmin tetap dapat merender undangan yang sudah terlanjur menggunakan template tersebut.

### FR-3: Manajemen Draf Undangan (Owner)
- Satu akun pemilik dapat memiliki banyak undangan.
- Setiap undangan memiliki atribut:
  - `slug`: 3–50 karakter, huruf kecil/angka/tanda hubung (`^[a-z0-9]+(?:-[a-z0-9]+)*$`), unik secara global.
  - **Reserved Slugs** yang ditolak: `www`, `api`, `admin`, `app`, `dashboard`, `mail`, `assets`.
  - `templateId`: UUID template aktif.
  - `names`: 1–120 karakter (wajib).
  - `photo`: URL `http`/`https` valid (maks. 2048 karakter) atau string kosong.
  - `date`: format tanggal ISO (`YYYY-MM-DD`) atau string kosong.
  - `location`: teks lokasi maks. 300 karakter.
  - `maps`: URL `http`/`https` valid (maks. 2048 karakter) atau string kosong.
  - `story`: teks cerita maks. 3000 karakter.

### FR-4: Pratinjau & Publikasi
- Pratinjau (`/preview/:id`) hanya dapat diakses oleh pemilik undangan terkait (mengembalikan `404` jika bukan pemilik).
- Publikasi hanya berhasil apabila `date` dan `location` tidak kosong; jika kosong, API mengembalikan status `400`.
- Setelah berstatus `published = true`:
  - Perubahan `slug` ditolak dengan status `409` (`Alamat sudah dikunci.`).
  - Pembaruan detail acara pada undangan terbit tetap mewajibkan `date` dan `location` terisi (`400` jika dikosongkan).

### FR-5: Halaman Undangan Publik & RSVP
- Hanya undangan dengan `published = true` yang dapat diakses melalui endpoint publik (mengembalikan `404` jika masih draf atau tidak ditemukan).
- Halaman publik menampilkan nama pasangan, foto (jika ada), tanggal acara terformat lokal Indonesia (`id-ID`), lokasi, tautan peta, cerita, dan formulir RSVP dengan gaya `layout` dan `accent` dari template terkait.
- Validasi RSVP tamu:
  - `name`: 1–100 karakter.
  - `attending`: boolean.
  - `guests`: integer 1–10 (jika `attending = false`, disimpan sebagai `0` di database).
- Pembatasan pengiriman RSVP (rate limit): maksimal **3 permintaan per 60 detik** per kombinasi `invitationId` dan nama tamu (`rsvp:<invitationId>:<name_lowercase>`).

---

## 5. Persyaratan Non-Fungsional & Keamanan

### Keamanan
- **Proteksi Origin / CSRF (`src/middleware/origin.ts`):** Semua metode non-`GET`/`HEAD`/`OPTIONS` memeriksa header `sec-fetch-site` dan `origin`. Permintaan `cross-site` ditolak (`403`), dan permintaan dari luar origin dashboard ditolak kecuali untuk endpoint RSVP publik (`POST /api/public/:slug/rsvps`).
- **Isolasi Data:** Seluruh operasi baca/ubah undangan, pratinjau, dan daftar RSVP memfilter berdasarkan `ownerId === res.locals.user.id`.
- **Keamanan Sesi:** Cookie sesi menggunakan `httpOnly: true`, `sameSite: 'lax'`, dan `secure: true` ketika `APP_DOMAIN !== 'localhost'`.
- **Kontrol Cache SSR:** Halaman Nuxt mengirimkan header `cache-control: no-store` pada server-side rendering untuk mencegah kebocoran state antar pengguna.

### Arsitektur & Jaringan
- Express mendengarkan di loopback (`API_PORT`, default `4000`), sementara Nuxt bertindak sebagai proxy untuk `/api/**` menuju `API_ORIGIN` (default `http://127.0.0.1:4000`).
- Pada lingkungan produksi, domain utama dan wildcard subdomain (`*.<APP_DOMAIN>`) harus diarahkan melalui reverse proxy dengan HTTPS dan meneruskan hostname asli ke Nuxt.

---

## 6. Model Data (PostgreSQL + Drizzle ORM)

Skema didefinisikan pada `src/db/schema.ts` (menggunakan struktur modular `src/modules/*` untuk auth, templates, invitations, dan public):

1. **`users`**
   - `id` (UUID, PK, default random)
   - `email` (TEXT, NOT NULL, UNIQUE)
   - `passwordHash` (TEXT, NOT NULL)
   - `admin` (BOOLEAN, NOT NULL, default `false`)

2. **`templates`**
   - `id` (UUID, PK, default random)
   - `name` (TEXT, NOT NULL, UNIQUE)
   - `layout` (TEXT, NOT NULL — `'garden' | 'classic'`)
   - `accent` (TEXT, NOT NULL — hex `#RRGGBB`)
   - `active` (BOOLEAN, NOT NULL, default `true`)

3. **`invitations`**
   - `id` (UUID, PK, default random)
   - `ownerId` (UUID, NOT NULL, FK -> `users.id`)
   - `templateId` (UUID, NOT NULL, FK -> `templates.id`)
   - `slug` (TEXT, NOT NULL, UNIQUE)
   - `names` (TEXT, NOT NULL)
   - `photo` (TEXT, NOT NULL)
   - `date` (TEXT, NOT NULL)
   - `location` (TEXT, NOT NULL)
   - `maps` (TEXT, NOT NULL)
   - `story` (TEXT, NOT NULL)
   - `published` (BOOLEAN, NOT NULL, default `false`)

4. **`rsvps`**
   - `id` (UUID, PK, default random)
   - `invitationId` (UUID, NOT NULL, FK -> `invitations.id`)
   - `name` (TEXT, NOT NULL)
   - `attending` (BOOLEAN, NOT NULL)
   - `guests` (INTEGER, NOT NULL)

---

## 7. Daftar Endpoint API (`/api`)

| Kategori | Method & Path | Akses | Fungsi |
| --- | --- | --- | --- |
| **Sistem** | `GET /api/health` | Publik | Cek status kesehatan API (`{ ok: true }`) |
| **Sistem** | `GET /api/config` | Publik | Mengembalikan `APP_DOMAIN` untuk resolusi link/subdomain |
| **Auth** | `POST /api/auth/:action` | Publik | `register`, `login`, atau `logout` (wajib `application/json`) |
| **Auth** | `GET /api/me` | Publik/Sesi | Mengembalikan profil user aktif atau `null` |
| **Template** | `GET /api/templates` | Owner/Admin | Daftar template berstatus `active = true` |
| **Template** | `GET /api/admin/templates` | Superadmin | Daftar seluruh template (aktif & nonaktif) |
| **Template** | `POST /api/admin/templates` | Superadmin | Membuat template baru |
| **Template** | `PATCH /api/admin/templates/:id` | Superadmin | Memperbarui template |
| **Undangan** | `GET /api/invitations` | Owner/Admin | Daftar undangan milik user yang login |
| **Undangan** | `POST /api/invitations` | Owner/Admin | Membuat draf undangan baru |
| **Undangan** | `PATCH /api/invitations/:id` | Owner/Admin | Memperbarui draf/detail undangan milik sendiri |
| **Undangan** | `POST /api/invitations/:id/publish` | Owner/Admin | Menerbitkan undangan dan mengunci `slug` |
| **Undangan** | `GET /api/invitations/:id/preview` | Owner/Admin | Data pratinjau undangan + template milik sendiri |
| **Undangan** | `GET /api/invitations/:id/rsvps` | Owner/Admin | Daftar RSVP untuk undangan milik sendiri |
| **Publik** | `GET /api/public/:slug` | Publik | Mengambil data undangan terbit berdasarkan `slug` |
| **Publik** | `POST /api/public/:slug/rsvps` | Publik | Mengirim RSVP tamu untuk undangan terbit |

---

## 8. Status Implementasi & Roadmap Selanjutnya

### Sudah Terimplementasi
- Seluruh backend API modular (`src/server.ts`, `src/modules/*`), skema database Drizzle (`src/db/`), seeding (`src/scripts/seed.ts`), middleware origin/auth/rateLimiter, dan sesi Redis.
- Seluruh antarmuka Nuxt/Vue modular (`app/modules/*`) berbasis `shadcn-vue` & Tailwind CSS v4 (login, dashboard, editor undangan, manajemen template superadmin, pratinjau, halaman publik, dan form RSVP).
- **38 unit test** (`bun test tests/unit`): 27 tes backend (validasi skema & middleware origin) dan 11 tes frontend (resolusi view URL, pembuatan link, format tanggal, dan payload RSVP).
- Type-check TypeScript (`tsc --noEmit` dengan target ESNext strict) lolos tanpa error.

### Prioritas Pengembangan & Verifikasi Berikutnya
1. **Verifikasi Build & Alur E2E Lokal:** Menjalankan `bun run build` dan menguji alur penuh di browser (registrasi -> buat draf -> pratinjau -> publish -> kirim RSVP -> lihat RSVP) dengan PostgreSQL dan Redis aktif.
2. **Integration Test:** Menambahkan integration test Bun terhadap PostgreSQL dan Redis khusus tes untuk memverifikasi isolasi antar-akun, keunikan & penguncian `slug` setelah publish, serta akurasi pencatatan RSVP.
3. **Deployment Produksi:** Menyiapkan wildcard DNS (`*.domain`), reverse proxy, dan sertifikat HTTPS untuk akses dashboard serta subdomain undangan publik.
