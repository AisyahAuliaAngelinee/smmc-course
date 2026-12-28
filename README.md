# SMMC Course

Portal pembelajaran Rumah Sakit Satu Mimpi dengan tampilan murid dan FTO/Diklat. Next.js App Router client, NestJS server berpola MVC, MongoDB dengan Mongoose, Discord OAuth, Framer Motion, komponen Button bergaya shadcn/ui dengan Animate UI, Radix dialog, dan Excalidraw.

**Status: implementasi awal tersimpan di GitHub; integrasi produksi dan preview localhost belum diverifikasi.** Lihat [Sprint 01](docs/sprints/SPRINT-01.md) untuk hasil pengujian dan hambatan lingkungan. Proyek tidak otomatis melakukan deployment.

## Jalankan lokal

Node.js 22.12+ dan pnpm 12 (`corepack enable` atau `npm install -g pnpm`). Proyek ini memakai pnpm; jangan jalankan `npm install` agar tidak muncul `package-lock.json`.

```sh
cd client
pnpm install
pnpm dev
```

Terminal lain:

```sh
cd server
pnpm install
pnpm dev
```

Buka http://localhost:3000. API berada di http://127.0.0.1:4000. File environment lokal sudah disediakan dengan konfigurasi nonsecret; isi nilai kosong melalui editor lokal. Jangan kirim secret dalam chat atau commit.

Mode demo client menggunakan data simulasi, menyimpan appointment/materi/agenda/pengumuman/canvas pada browser, dan tidak mengirim pesan Discord. Atur NEXT_PUBLIC_DEMO_MODE=false untuk integrasi nyata. Jangan aktifkan demo pada deployment produksi.

## Environment

Nilai rahasia tidak didokumentasikan.

| Lokasi            | Key                         | Fungsi                                |
| ----------------- | --------------------------- | ------------------------------------- |
| client/.env.local | API_INTERNAL_URL            | URL backend server-side               |
| client/.env.local | NEXT_PUBLIC_DEMO_MODE       | Aktifkan demo lokal                   |
| client/.env.local | NEXT_PUBLIC_ANATOMY_URL     | URL atlas hasil build                 |
| server/.env       | NODE_ENV                    | Environment aplikasi                  |
| server/.env       | PORT                        | Port backend                          |
| server/.env       | CLIENT_ORIGIN               | Origin client untuk redirect dan CSRF |
| server/.env       | MONGODB_URI                 | Connection string MongoDB             |
| server/.env       | MONGODB_DB                  | Nama database                         |
| server/.env       | DISCORD_CLIENT_ID           | OAuth application ID                  |
| server/.env       | DISCORD_CLIENT_SECRET       | OAuth application secret              |
| server/.env       | DISCORD_REDIRECT_URI        | Callback OAuth pada domain client     |
| server/.env       | DISCORD_BOT_TOKEN           | Opsional; hanya untuk Hubungi Direksi |
| server/.env       | DISCORD_GUILD_ID            | Guild SMMC                            |
| server/.env       | DISCORD_DIREKSI_ROLE_ID     | ID role DIREKSI                       |
| server/.env       | DISCORD_STAFF_ROLE_ID       | ID role Staff Management              |
| server/.env       | DISCORD_CHAT_OOC_CHANNEL_ID | Opsional; hanya untuk Hubungi Direksi |

## Discord

Buat application di Discord Developer Portal dan daftarkan redirect URI sesuai server/.env. Login tidak memerlukan bot atau hak admin server: role dibaca lewat izin `guilds.members.read` dari pengguna yang login. Hanya pemilik role DIREKSI atau Staff Management yang dapat login.

Bot hanya diperlukan untuk Hubungi Direksi dan harus diundang oleh admin server. Berikan View Channel dan Send Messages untuk chat-ooc. Pastikan bot boleh mention role Direksi. Salin ID role dan channel menggunakan Developer Mode. Portal memeriksa role berdasarkan ID, bukan nama. Jangan gunakan permission Administrator bila tidak diperlukan.

## Akses

Semua fitur dapat dipakai tanpa login. Login Discord sebagai Diklat (role DIREKSI atau Staff Management) wajib untuk membuat, mengubah, dan menghapus materi, pengumuman, agenda, dan appointment. Nama, foto, dan role yang tampil mengikuti profil pengguna di server Discord. Pada mode demo, login di halaman `/login` hanya simulasi dan tidak memerlukan akun Discord.

## Anatomi

Jalankan `node scripts/setup-anatomy.mjs` setelah jaringan tersedia. Skrip mengambil repository yang diminta, menjalankan build upstream, lalu menyalin dist ke client/public/anatomy. Set NEXT_PUBLIC_ANATOMY_URL=/anatomy/index.html dan restart client. Atribusi upstream dipertahankan. Jangan commit folder vendor atau menghapus atribusi model.

## Verifikasi

```sh
pnpm check
pnpm test
```

`pnpm test` menguji API terhadap MongoDB sementara di memori dengan Discord tiruan. Jalankan pertama kali dengan internet karena binary MongoDB (sekitar 85 MB) diunduh sekali.

Gunakan browser tanpa login serta akun tanpa role, Staff Management, dan Direksi untuk memeriksa bahwa hanya Diklat yang dapat menambah materi dan agenda. Uji bentrok slot, penolakan/cancel, logout, OAuth state kedaluwarsa, tampilan mobile, keyboard dialog, dan kanvas.

## Vercel

Buat project frontend dengan root client (preset Next.js) dan backend dengan root server (preset NestJS). Vercel mendeteksi pnpm dari pnpm-lock.yaml dan kolom packageManager. Gunakan MongoDB Atlas. Isi environment masing-masing project; API_INTERNAL_URL menunjuk backend Vercel, CLIENT_ORIGIN domain frontend, callback Discord domain frontend /api/auth/callback. Redeploy setelah perubahan env. Jalankan preview lokal sebelum deployment.

## Bahasa dan tema

Teks antarmuka ditulis berpasangan, `tr("Indonesia", "English")`, dari `usePreferences()` di `client/lib/preferences.ts`. Konten dan padanan nilai database berada di `client/lib/content.ts`; terjemahan atlas 3D berada di `client/lib/anatomy`. Warna mode gelap berada di bagian akhir `client/app/globals.css`.

## Struktur

client/app, client/components, client/lib, client/public/assets; server/src; docs/sprints; scripts; assets.

Server memakai pola MVC dengan satu folder per fitur (auth, announcements, appointments, courses, events, images, materials, contact):

- Model (`*.model.ts`): skema Mongoose, index, dan validasi input Zod.
- View: client Next.js; server hanya mengirim JSON.
- Controller (`*.controller.ts`): route HTTP, cookie, dan validasi permintaan.
- Service (`*.service.ts`): aturan bisnis dan query. Akses model selalu lewat `DatabaseService.use()` agar koneksi dan index siap.

Dev server memakai tsx, yang tidak menghasilkan metadata tipe decorator. Karena itu dependency pada constructor harus ditulis eksplisit dengan `@Inject(NamaClass)`.

## GitHub

Repository: https://github.com/AisyahAuliaAngelinee/smmc-course (private). Topics: nextjs, nestjs, mongodb, discord-oauth, medical-education, learning-management-system, excalidraw, vercel. Jangan commit .env, node_modules, vendor, atau output build.

## Referensi

- https://github.com/wangzh12023/human-atlas-3d
- https://nextjs.org/docs
- https://docs.nestjs.com
- https://animate-ui.com/docs
- https://ui.shadcn.com
- https://docs.discord.com/developers/topics/oauth2
- https://vercel.com/docs/frameworks/backend/nestjs

Identitas font referensi tidak diketahui; digunakan padanan Manrope/DM Sans. Seluruh konten SOP yang ditranskripsikan adalah untuk simulasi GTA RP.

## Status environment pengerjaan

Dependency client dan server terpasang dengan pnpm (pnpm-lock.yaml per folder). Typecheck client, typecheck server, dan 26 pengujian (kebijakan dan API) lulus. Preview localhost di browser, login Discord nyata, koneksi MongoDB Atlas, dan aset Human Atlas 3D belum diverifikasi. Buka portal melalui http://localhost:3000, bukan 127.0.0.1, agar sesuai dengan CLIENT_ORIGIN dan redirect URI Discord. File .env lokal tidak diunggah ke GitHub.
