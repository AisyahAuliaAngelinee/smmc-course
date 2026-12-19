# SMMC Course — Spesifikasi Webapp

## Produk

Portal pembelajaran GTA RP Rumah Sakit Satu Mimpi. Identitas visual emerald #1F7A63, navy #081C2D, soft white #F5F7FA, cool gray #9AA3A8. Referensi gambar tidak menyebut nama font; Manrope untuk judul dan DM Sans untuk teks dipilih sebagai padanan visual.

## Pengguna dan akses

- Viewer: membaca panduan publik tanpa login. Tidak dapat mengakses appointment pribadi.
- Murid: anggota guild Discord 1409145995350245438 dengan role Staff Management.
- FTO/Diklat: DIREKSI, atau Staff Management yang juga memiliki role FTO terkonfigurasi.
- Role diperiksa ulang melalui Discord pada API portal. Pilihan tampilan demo hanya ada bila NEXT_PUBLIC_DEMO_MODE=true; pilihan tersebut tidak memberikan otorisasi backend.
- Permohonan akses: identifikasi Discord, form Nama / Role, bot mengirim ke channel chat-ooc dengan mention terbatas pada role DIREKSI. Maksimal satu permohonan per lima menit. Form role merupakan permohonan, bukan pemberian hak akses.

## Modul

1. Overview: hero pembelajaran, empat jenjang course, progress lokal, agenda, panduan operasional.
2. Course: Trainee, Medical Student, General Practitioner, Specialist; pencarian; daftar materi; panduan kartu dan surat dari referensi. Jumlah dan durasi adalah rancangan, bukan klaim materi lengkap.
3. Appointment: pengajuan pembelajaran, konsultasi, atau ujian kenaikan; murid melihat data sendiri; pengelola melihat dan memutuskan pengajuan. Slot satu jam, WIB, maksimal setahun mendatang, unik per mentor/tanggal/jam.
4. Calendar: tampilan bulanan appointment, navigasi bulan. Diklat dapat menerbitkan pelatihan, pendaftaran calon baru, atau ujian bersama dengan kapasitas; murid dapat mendaftar.
5. Anatomy: iframe viewer Human Atlas 3D dari URL terkonfigurasi. Skrip integrasi menyalin hasil build upstream beserta atribusi. Aset belum tersedia sampai proses unduh/build selesai.
6. Kanvas: Excalidraw (MIT), gambar bebas, objek, teks, impor/ekspor; penyimpanan browser. Belum kolaboratif atau tersimpan MongoDB.

## Data MongoDB

events (kapasitas dan peserta, pendaftaran atomik), sessions (TTL 8 jam), oauth (TTL 10 menit), limits (TTL), appointments (unique partial index pada slot active). Session cookie HttpOnly, SameSite=Lax, Secure production; pemeriksaan Origin pada mutasi. OAuth state sekali pakai. Token bot/secret hanya di backend.

## API

GET /api/health; GET /api/auth/discord; GET /api/auth/callback; GET /api/me; POST /api/logout; GET/POST /api/appointments; PATCH /api/appointments/:id; POST /api/contact; GET/POST /api/events; POST /api/events/:id/join.

## Deployment

Dua Vercel projects, root client dan server. Proxy Next /api menuju backend. MongoDB Atlas untuk database eksternal. Domain client menjadi origin dan callback Discord. Tidak ada deployment sebelum preview localhost ditinjau.

## Batas versi awal

Belum ada editor penerbitan course, file upload materi, penilaian ujian, notifikasi kalender, roster mentor individual, atau katalog seragam aktual. Memerlukan materi dan aturan resmi Diklat. Alur surat/kartu adalah SOP simulasi RP, bukan protokol klinis.
