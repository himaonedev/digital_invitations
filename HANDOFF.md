# Handoff Ruang Undangan

Status per 19 November 2026. Kode aplikasi ada di branch `main` pada [himaonedev/digital_invitations](https://github.com/himaonedev/digital_invitations). Commit aplikasi yang sudah terverifikasi di GitHub adalah `cbf8c9e`. Gunakan [README.md](README.md) untuk instruksi instalasi lengkap.

## Tujuan dan keputusan proyek

Ruang Undangan adalah aplikasi undangan digital. Superadmin mengelola template. Pemilik akun membuat draf, memilih alamat undangan, melakukan pratinjau, lalu menerbitkannya. Tamu bisa membuka undangan dan mengirim RSVP tanpa akun.

- Backend berjalan di Bun dengan TypeScript, Express, Zod, PostgreSQL melalui Drizzle ORM, dan Redis. Development lokal tanpa Docker.
- Frontend menggunakan Nuxt 4 dan Vue 3. Backend berada langsung di `src/` pada root proyek, frontend di `app/`.
- Satu akun bisa punya beberapa undangan. Subdomain melekat pada undangan dan slug unik untuk seluruh aplikasi. Slug dikunci setelah publish supaya tautan yang sudah dibagikan tetap berlaku.
- Satu database PostgreSQL menyimpan akun, template, undangan, dan RSVP. Redis menyimpan sesi dan mendukung rate limit.
- Lokal menggunakan `http://localhost:3000/i/aldodandesi`. Produksi menggunakan subdomain seperti `aldodandesi.undangandigital.com` setelah wildcard DNS dan HTTPS dikonfigurasi.

## Sudah dikerjakan

| Bagian | Implementasi | Mulai baca dari |
| --- | --- | --- |
| Backend | Entry point, routing modular, controller, service, middleware, validasi, serta setup PostgreSQL dan Redis | `src/index.ts`, `src/routes/index.ts` |
| Akun | Daftar, masuk, keluar, sesi Redis dengan cookie HTTP-only, dan akun superadmin dari konfigurasi startup | `src/controllers/auth.ts`, `src/services/sessions.ts` |
| Undangan | Draf, edit nama pasangan, foto via URL, tanggal, lokasi, cerita, pratinjau pemilik, publish, dan akses tamu | `src/controllers/invitations.ts`, `src/controllers/public.ts` |
| Template dan RSVP | Dua layout bawaan, pengaturan nama, warna dan ketersediaan template, serta daftar RSVP untuk pemilik | `src/controllers/templates.ts`, `src/database/schema.ts` |
| Frontend | Login, dashboard, editor undangan, pengelolaan template, halaman publik dan formulir RSVP dipisah per fitur | `app/app.vue`, `app/components/dashboard/`, `app/components/public/` |
| Tes | Unit test backend dan frontend menggunakan Bun Test | `tests/unit/`, `tests/unit/frontend/` |

## Status verifikasi

- `bun run test` lulus **38 unit test**. Sebanyak 27 tes mencakup validasi dan middleware origin backend. Sebanyak 11 tes mencakup resolusi URL, format tanggal, dan payload RSVP frontend.
- Backend lolos bundling dengan Bun. Delapan komponen Vue lolos kompilasi template untuk browser dan SSR.
- Build Nuxt penuh dan uji alur login sampai RSVP dengan PostgreSQL dan Redis masih belum terverifikasi. Deployment publik, DNS, dan sertifikat HTTPS belum dikonfigurasi.

## Lanjut dari laptop baru

1. Pasang Git, Bun, dan Node.js 22+. Siapkan PostgreSQL dan Redis mengikuti README. Di Windows, Redis bisa berjalan di Ubuntu lewat WSL.
2. Clone proyek. Kalau folder repo sudah ada di laptop baru, gunakan `git pull` dari dalam folder itu.

   ```powershell
   git clone https://github.com/himaonedev/digital_invitations.git
   Set-Location digital_invitations
   bun install
   bun run test
   if (!(Test-Path .env)) { Copy-Item .env.example .env }
   notepad .env
   ```

3. Buat database lokal bernama `digital_invitations` dan isi `DATABASE_URL` serta `REDIS_URL` di `.env`. Untuk membuat superadmin, isi `ADMIN_EMAIL` dan `ADMIN_PASSWORD` dengan minimal 12 karakter. Gunakan `APP_DOMAIN=localhost` untuk lokal.
4. Jalankan `bun --env-file=.env run db:push` pada database development. Buka dua terminal dari root proyek. Jalankan `bun run api` di terminal pertama dan `bun run dev` di terminal kedua.
5. Buka `http://localhost:3000`. Cek jalur frontend ke backend dengan `Invoke-RestMethod http://localhost:3000/api/health`.

Git membawa kode, dokumentasi, dan skema database. Untuk membawa akun, undangan, dan RSVP lokal yang sudah ada, ekspor PostgreSQL dari laptop lama lalu pulihkan di laptop baru. Buat ulang `.env` atau pindahkan kredensial secara aman. Sesi dari Redis lokal dapat dibuat ulang dengan login.

## Prioritas untuk diteruskan

1. Verifikasi `bun run build` dan alur browser dari daftar, buat draf, pratinjau, publish, hingga mengirim dan melihat RSVP.
2. Tambahkan integration test Bun dengan PostgreSQL dan Redis khusus tes. Prioritaskan isolasi antar-akun, slug unik, slug terkunci setelah publish, dan RSVP masuk ke undangan yang tepat.
3. Setelah alur lokal stabil, siapkan wildcard DNS dan HTTPS. Cek akses dari domain dashboard dan subdomain undangan.

Untuk sesi Codex baru, gunakan konteks berikut.

> Lanjutkan proyek Ruang Undangan di folder repo yang sedang dibuka. Baca HANDOFF.md dan README.md, cek git status, lalu mulai dari prioritas pertama yang belum selesai. Backend langsung di src/, frontend Nuxt di app/, dan tes memakai Bun Test. Development lokal tanpa Docker.
