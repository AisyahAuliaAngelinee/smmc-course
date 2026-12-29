# SMMC Course

Portal pembelajaran Rumah Sakit Satu Mimpi (GTA RP) untuk murid dan tim Diklat. Murid membaca course, pengumuman, dan kalender tanpa login; Diklat mengelola semuanya langsung dari portal setelah login Discord.

- Situs: https://smmc-course.vercel.app
- Spesifikasi: [docs/SPECIFICATION.md](docs/SPECIFICATION.md)
- Riwayat pengerjaan: [Sprint 01](docs/sprints/SPRINT-01.md), [Sprint 02](docs/sprints/SPRINT-02.md)

## Fitur

| Fitur                  | Untuk semua pengunjung                                      | Tambahan untuk Diklat                                 |
| ---------------------- | ----------------------------------------------------------- | ----------------------------------------------------- |
| Ringkasan              | Sorotan pengumuman, jenjang course, panduan, kalender kecil | Kelola course dan panduan dari kartunya               |
| Pengumuman             | Tabel dan detail pengumuman                                 | Tambah, ubah, hapus satu atau beberapa sekaligus      |
| Course dan materi      | Materi dengan tab, langkah bergambar, dan lampiran          | Tambah, ubah, hapus, termasuk course dan modul bawaan |
| Kalender               | Event bulanan, hitung mundur, simpan ke Google Calendar     | Event dengan jam dan menit, ikon, dan warna sendiri   |
| Anatomi 3D             | Human Atlas 3D dalam bahasa Indonesia atau Inggris          | -                                                     |
| Pencarian dan tampilan | Pencarian di navbar, dua bahasa, mode terang dan gelap      | -                                                     |

Appointment dan kanvas anotasi (Excalidraw) disembunyikan sementara. Ubah nilainya menjadi `true` di `client/lib/features.ts` untuk menampilkannya kembali; data dan API appointment tetap ada.

## Teknologi

- Client: Next.js App Router, React, Framer Motion, Radix UI, Animate UI, React DayPicker, dan Sonner. Komponennya mengikuti gaya shadcn/ui dengan CSS biasa di `client/app/globals.css`, tanpa Tailwind.
- Server: NestJS berpola MVC, Mongoose, dan Zod.
- Layanan: MongoDB Atlas, Discord OAuth, dan Vercel.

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

Buka http://localhost:3000. API berada di http://127.0.0.1:4000. Sebelum menjalankan pertama kali, salin `client/.env.example` menjadi `client/.env.local` dan `server/.env.example` menjadi `server/.env`, lalu isi nilainya lewat editor lokal. Jangan kirim secret dalam chat atau commit.

Buka portal lewat localhost, bukan 127.0.0.1, agar sesuai dengan CLIENT_ORIGIN dan redirect URI Discord. Jika MONGODB_URI di `server/.env` menunjuk ke database produksi, perubahan dari komputer lokal langsung terlihat di situs.

Mode demo client menyimpan course, materi, event, dan pengumuman pada browser serta tidak mengirim pesan Discord. Atur NEXT_PUBLIC_DEMO_MODE=false untuk integrasi nyata. Build di Vercel sengaja digagalkan bila mode demo aktif.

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

Bot hanya diperlukan untuk Hubungi Direksi; tanpa bot, form itu tidak dapat mengirim pesan. Bot harus diundang oleh admin server. Berikan View Channel dan Send Messages untuk chat-ooc. Pastikan bot boleh mention role Direksi. Salin ID role dan channel menggunakan Developer Mode. Portal memeriksa role berdasarkan ID, bukan nama. Jangan gunakan permission Administrator bila tidak diperlukan.

## Akses

Semua fitur untuk murid dapat dipakai tanpa login. Login Discord sebagai Diklat (role DIREKSI atau Staff Management) wajib untuk membuat, mengubah, dan menghapus course, materi, pengumuman, event, dan appointment; keduanya memiliki hak yang sama. Nama, foto, dan role yang tampil mengikuti profil pengguna di server Discord. Pada mode demo, login di halaman `/login` hanya simulasi dan tidak memerlukan akun Discord.

Di HP, tombol login membuka aplikasi Discord lewat `discord://` (iPhone) atau `intent://` (Android); lihat `client/lib/discord-app.ts`. Skema ini tidak didokumentasikan Discord dan dapat berubah, jadi tautan "Masuk lewat browser" harus tetap ada.

## Anatomi

Di Vercel, atlas dibangun otomatis pada setiap deployment client. Untuk komputer lokal, jalankan `node scripts/setup-anatomy.mjs` dengan koneksi internet, lalu set NEXT_PUBLIC_ANATOMY_URL=/anatomy/index.html dan restart client. Skrip mengambil versi Human Atlas 3D yang sudah dikunci, membangunnya, lalu menyalin hasilnya ke client/public/anatomy. Jangan commit folder vendor atau menghapus atribusi model.

## Verifikasi

```sh
pnpm check
pnpm test
```

`pnpm test` menguji API terhadap MongoDB sementara di memori dengan Discord tiruan. Jalankan pertama kali dengan internet karena binary MongoDB (sekitar 85 MB) diunduh sekali.

Ada 31 pengujian: 6 untuk aturan akses dan waktu, 25 untuk API. Tampilan belum memiliki pengujian otomatis di repository, jadi periksa perubahan UI di browser: sebagai tamu dan sebagai Diklat, di desktop dan ponsel, mode terang dan gelap, serta bahasa Indonesia dan Inggris.

## Vercel

Dua project memakai repository ini: `smmc-course` dengan root client (preset Next.js) dan `smmc-course-api` dengan root server (preset NestJS, region Singapura). Setiap push ke `main` otomatis men-deploy keduanya, jadi jalankan verifikasi sebelum push.

Isi environment di masing-masing project: API_INTERNAL_URL menunjuk ke backend Vercel, CLIENT_ORIGIN ke domain client, dan DISCORD_REDIRECT_URI ke domain client dengan path /api/auth/callback. Deploy ulang setelah mengubah environment.

## Bahasa dan tema

Teks antarmuka ditulis berpasangan, `tr("Indonesia", "English")`, dari `usePreferences()` di `client/lib/preferences.ts`. Konten dan padanan nilai database berada di `client/lib/content.ts`; konten buatan Diklat menyimpan versi Inggris di kolom `en` dan diterjemahkan lewat `client/lib/translate.ts`; terjemahan atlas 3D berada di `client/lib/anatomy`. Warna mode gelap berada di bagian akhir `client/app/globals.css`.

## Struktur

| Folder            | Isi                                                                           |
| ----------------- | ----------------------------------------------------------------------------- |
| client/app        | Halaman, layout, dan CSS                                                      |
| client/components | Komponen fitur; `ui/` berisi komponen dasar bergaya shadcn/ui                 |
| client/lib        | Konten bawaan, terjemahan, pemanggilan API, dan sakelar fitur (`features.ts`) |
| server/src        | API, satu folder per fitur                                                    |
| docs              | Spesifikasi dan catatan sprint                                                |
| scripts           | Pemasangan Human Atlas 3D                                                     |

Course, panduan, dan modul bawaan berada di kode client. Database hanya menyimpan perubahannya dengan ID yang sama; yang dihapus ditandai `hidden`.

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
- https://daypicker.dev
- https://sonner.emilkowal.ski
- https://docs.discord.com/developers/topics/oauth2
- https://vercel.com/docs/frameworks/backend/nestjs

Identitas font referensi tidak diketahui; digunakan padanan Manrope/DM Sans. Seluruh konten SOP yang ditranskripsikan adalah untuk simulasi GTA RP.
