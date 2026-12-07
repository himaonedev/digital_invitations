# Ruang Undangan

Aplikasi undangan digital. Superadmin mengatur template. Pemilik akun membuat draf, mengisi detail acara, memilih alamat unik, lalu menerbitkan undangan. Tamu membuka link dan mengirim RSVP tanpa akun.

Untuk pindah laptop atau melanjutkan kerja di sesi baru, baca [HANDOFF.md](HANDOFF.md).

## Stack

| Bagian | Teknologi |
| --- | --- |
| Frontend | Nuxt 4, Vue 3, TypeScript, Tailwind CSS v4, shadcn-vue |
| API | Bun, Express 5, TypeScript, Zod 4 |
| Data | PostgreSQL, Drizzle ORM, Drizzle Kit |
| Sesi dan rate limit | Redis, cookie sesi HTTP-only |
| Unit test | Test runner bawaan Bun |

## Struktur folder

```text
digital_invitations/
├── app/                      # Frontend Nuxt (modular)
│   ├── app.vue               # Memilih dashboard, undangan publik, atau pratinjau
│   ├── assets/css/main.css   # Tailwind CSS v4 dan token tema shadcn-vue
│   ├── components/ui/        # Komponen primitif shadcn-vue (Button, Card, Input, dll.)
│   ├── composables/          # State dan umpan balik permintaan API
│   ├── lib/                  # Helper cn() dan utilitas undangan (alamat, tanggal, payload RSVP)
│   └── modules/              # Modul fitur (auth, dashboard, invitations, public, templates)
│       └── <modul>/          # Masing-masing berisi *.types.ts, *.service.ts, dan components/
├── src/                      # Backend Express (modular)
│   ├── server.ts             # Setup Express, middleware, mount modul, dan start API
│   ├── config/               # Konfigurasi environment (env.ts)
│   ├── db/                   # Koneksi Drizzle PostgreSQL (index.ts) dan skema + relasi (schema.ts)
│   ├── lib/                  # Redis client, HTTP error handler, dan helper validasi bersama
│   ├── middleware/           # Autentikasi, origin, rate limiter, dan error handler
│   ├── modules/              # Modul fitur (auth, invitations, public, templates)
│   │   └── <modul>/          # Masing-masing berisi *.routes.ts, *.controller.ts, *.service.ts, *.schema.ts
│   └── scripts/              # Seeding template bawaan dan akun superadmin (seed.ts)
├── tests/unit/               # Unit test backend dan frontend
├── .env.example
├── drizzle.config.ts
├── nuxt.config.ts
├── package.json
└── PRD.md
```

Alur publish bisa ditelusuri dari `src/modules/invitations/invitation.routes.ts`, lalu `src/middleware/auth.ts`, `src/modules/invitations/invitation.controller.ts`, dan `src/modules/invitations/invitation.service.ts`.

## Instalasi Windows tanpa Docker

### 1. Siapkan runtime

Pasang Bun dan Node.js 22 atau lebih baru. Bun menjalankan API, instalasi package, dan unit test. Node.js menjalankan CLI Nuxt dan Drizzle. Buka ulang PowerShell setelah instalasi, lalu cek versinya. [Instalasi Bun](https://bun.com/docs/installation) · [Prasyarat Nuxt](https://nuxt.com/docs/4.x/getting-started/installation)

```powershell
bun --version
node --version
Set-Location 'C:\Users\gibran\Documents\Codex\digital_invitations'
bun install
```

### 2. Siapkan PostgreSQL

Pasang PostgreSQL dan jalankan servicenya. Untuk instalasi lokal standar, gunakan port `5432` dan buat database kosong bernama `digital_invitations`. Di pgAdmin, buka **Databases → Create → Database**. Jika `psql` sudah tersedia di PATH, gunakan perintah berikut. [Installer PostgreSQL untuk Windows](https://www.postgresql.org/download/windows/)

```powershell
psql -h localhost -p 5432 -U postgres -d postgres -c "CREATE DATABASE digital_invitations;"
```

### 3. Siapkan Redis

Di Windows, kamu bisa memakai Redis di Ubuntu lewat WSL atau endpoint Redis managed yang sudah kamu punya. Untuk WSL, jalankan `wsl --install -d Ubuntu` dari PowerShell administrator jika WSL belum terpasang. Restart bila diminta. Setelah Ubuntu siap, jalankan ini **di terminal Ubuntu**. [Instalasi WSL](https://learn.microsoft.com/en-us/windows/wsl/install) · [Instalasi Redis](https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/)

```bash
sudo apt update
sudo apt install redis-server
sudo service redis-server start
redis-cli ping
```

Kalau Redis siap, `redis-cli ping` mengembalikan `PONG`. Untuk memastikan API Windows bisa menjangkaunya, jalankan `Test-NetConnection localhost -Port 6379` dari PowerShell dan cek `TcpTestSucceeded`. Jika memakai Redis managed, langsung gunakan URL koneksi dari provider di langkah berikutnya.

### 4. Isi environment dan buat tabel

Dari root proyek, salin file contoh satu kali. Kalau `.env` sudah ada, langsung edit file tersebut.

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
```

| Variabel | Nilai lokal atau fungsi |
| --- | --- |
| `DATABASE_URL` | `postgresql://postgres:KATA_SANDI@localhost:5432/digital_invitations`. Ganti username dan password sesuai PostgreSQL kamu. Encode karakter khusus pada password untuk URL. |
| `REDIS_URL` | `redis://localhost:6379` atau URL koneksi dari provider |
| `APP_DOMAIN` | `localhost` selama development |
| `API_PORT` | `4000` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Isi keduanya untuk membuat superadmin saat API start. Kata sandi minimal 12 karakter. Kosongkan keduanya jika belum perlu akun admin. |
| `API_ORIGIN` | Opsional. Alamat Express untuk proxy Nuxt. Default-nya `http://127.0.0.1:4000`. |

API menyiapkan dua template bawaan saat startup. Kredensial admin di `.env` membuat akun admin baru dan tidak mereset kata sandi admin yang sudah terdaftar. Simpan `.env` secara lokal karena berisi kredensial.

```powershell
bun --env-file=.env run db:push
bun run db:seed
```

Perintah `db:push` menyinkronkan skema Drizzle ke database yang ditunjuk oleh `DATABASE_URL`, sedangkan `db:seed` menjalankan seeding template bawaan dan akun superadmin secara manual (juga berjalan otomatis saat API start). Gunakan database development saat mengikuti langkah ini.

### 5. Jalankan API dan frontend

Buka dua PowerShell di root proyek. Di terminal pertama jalankan API.

```powershell
bun run api
```

Di terminal kedua jalankan Nuxt.

```powershell
bun run dev
```

Buka [dashboard lokal](http://localhost:3000). Untuk cek jalur Nuxt ke Express, jalankan `Invoke-RestMethod http://localhost:3000/api/health` dari PowerShell. Respons yang diharapkan adalah `ok = True`.

### 6. Coba alur undangan

1. Daftar akun pemilik dan pilih **Buat undangan**.
2. Pilih template dan isi nama pasangan serta slug, misalnya `aldodandesi`. Masukkan URL gambar kalau ingin menampilkan foto.
3. Isi tanggal dan lokasi, simpan, buka pratinjau, lalu publikasikan.
4. Buka `http://localhost:3000/i/aldodandesi`. Kirim RSVP dari halaman itu, lalu cek **Lihat RSVP** di dashboard.
5. Masuk dengan akun superadmin untuk mengatur layout, warna, dan ketersediaan template.

Slug unik per undangan dan dikunci setelah publish. Detail acara masih bisa diubah. Template yang dinonaktifkan tetap bisa merender undangan yang sudah menggunakannya.

## Unit test

Jalankan dari root proyek setelah `bun install`.

```powershell
bun test tests/unit
```

Tes menguji normalisasi akun dan slug, validasi draf, template, batas jumlah tamu, serta middleware origin. Unit test frontend di `tests/unit/frontend/` menguji pemilihan halaman berdasarkan URL, pembuatan link, format tanggal, dan payload RSVP. Tes ini bisa dijalankan tanpa menyalakan Nuxt, Express, PostgreSQL, atau Redis. Untuk mengecek koneksi dan perilaku antar-layanan, gunakan alur uji manual di atas.

## Build dan subdomain publik

```powershell
bun run build
node .output/server/index.mjs
```

Untuk menjalankan API tanpa mode watch, gunakan `bun run start` (atau `bun --env-file=.env src/server.ts`) di proses terpisah. Set `APP_DOMAIN` di API ke domain utama, misalnya `undangandigital.com`. Arahkan DNS domain utama dan wildcard `*.undangandigital.com` ke reverse proxy dengan HTTPS untuk keduanya. Teruskan hostname asli ke Nuxt. Nuxt menggunakan hostname seperti `aldodandesi.undangandigital.com` untuk mengambil data undangan dari Express.

Express mendengarkan di loopback. Nuxt meneruskan `/api/**` ke Express. Jika port API berubah, set `API_ORIGIN` di lingkungan proses Nuxt sebelum dev atau build, misalnya `$env:API_ORIGIN = 'http://127.0.0.1:4001'`.

## Kalau gagal start

| Gejala | Yang perlu dicek |
| --- | --- |
| `bun` atau `node` tidak dikenali | Buka PowerShell baru dan cek apakah runtime sudah masuk PATH. |
| Drizzle tidak bisa tersambung | Cek service PostgreSQL, nama database, port, dan kredensial di `DATABASE_URL`. |
| API terus menampilkan error Redis | Jalankan `redis-cli ping` dari Ubuntu dan cek `REDIS_URL`. |
| Dashboard menampilkan API belum terhubung | Pastikan `bun run api` sudah berjalan dan `API_ORIGIN` cocok dengan `API_PORT`. |
