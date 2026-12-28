# SMMC Course — Spesifikasi Webapp

## Produk

Portal pembelajaran GTA RP Rumah Sakit Satu Mimpi. Antarmuka tersedia dalam bahasa Indonesia (bawaan) dan Inggris serta mode terang (bawaan) dan gelap; pilihan disimpan di browser. Isi yang ditulis pengguna dan nilai di database tidak diterjemahkan. Identitas visual emerald #1F7A63, navy #081C2D, soft white #F5F7FA, cool gray #9AA3A8. Referensi gambar tidak menyebut nama font; Manrope untuk judul dan DM Sans untuk teks dipilih sebagai padanan visual.

## Pengguna dan akses

- Tamu: semua fitur terbuka tanpa login (course, materi, appointment, calendar, anatomi, kanvas, hubungi Direksi). Dikenali lewat cookie tamu; hanya melihat dan membatalkan appointment miliknya di browser yang sama. Nama wajib diisi saat membuat appointment.
- Murid: pengunjung yang login Discord tanpa hak pengelola; hak aksesnya sama dengan tamu.
- FTO/Diklat: DIREKSI, atau Staff Management yang juga memiliki role FTO terkonfigurasi. Wajib login untuk menambah materi, menerbitkan agenda, dan memutuskan appointment.
- Role diperiksa ulang melalui Discord pada API portal. Tombol "Untuk Diklat" membuka halaman /login yang berisi login Discord dan tautan Hubungi Direksi; bila NEXT_PUBLIC_DEMO_MODE=true login hanya mengganti tampilan simulasi dan tidak memberikan otorisasi backend.
- Permohonan akses: form Nama / Role, bot mengirim ke channel chat-ooc dengan mention terbatas pada role DIREKSI. Maksimal satu permohonan per lima menit per pengunjung dan satu per 30 detik untuk seluruh portal. Form role merupakan permohonan, bukan pemberian hak akses.

## Modul

1. Overview: hero pembelajaran, empat jenjang course, progress lokal, kalender kecil dengan agenda terdekat, panduan operasional.
2. Course: Trainee, Medical Student, General Practitioner, Specialist; pencarian; daftar materi; panduan kartu dan surat dari referensi. Diklat dapat menambah materi (judul, isi, tautan opsional) yang langsung terbit untuk umum. Jumlah dan durasi adalah rancangan, bukan klaim materi lengkap.
3. Appointment: pengajuan pembelajaran, konsultasi, atau ujian kenaikan; murid melihat data sendiri; pengelola melihat dan memutuskan pengajuan. Slot satu jam, WIB, maksimal setahun mendatang, unik per mentor/tanggal/jam.
4. Calendar: tampilan bulanan appointment, navigasi bulan. Diklat dapat menerbitkan pelatihan, pendaftaran calon baru, atau ujian bersama dengan kapasitas; murid dapat mendaftar.
5. Anatomy: iframe viewer Human Atlas 3D dari URL terkonfigurasi. Skrip integrasi menyalin hasil build upstream beserta atribusi. Aset belum tersedia sampai proses unduh/build selesai. Teks viewer diterjemahkan di iframe mengikuti bahasa portal selama viewer berada di origin yang sama; nama struktur memakai istilah Inggris/Latin.
6. Kanvas: Excalidraw (MIT), gambar bebas, objek, teks, impor/ekspor; penyimpanan browser. Belum kolaboratif atau tersimpan MongoDB.

## Data MongoDB

Diakses melalui Mongoose; skema tiap koleksi berada di `server/src/**/*.model.ts`.

materials (materi Diklat), events (kapasitas dan peserta, pendaftaran atomik), sessions (TTL 8 jam), oauth (TTL 10 menit), limits (TTL), appointments (unique partial index pada slot active). Session cookie HttpOnly, SameSite=Lax, Secure production; pemeriksaan Origin pada mutasi. OAuth state sekali pakai. Token bot/secret hanya di backend.

## API

GET /api/health; GET /api/auth/discord; GET /api/auth/callback; GET /api/me; POST /api/logout; GET/POST /api/appointments; PATCH /api/appointments/:id; POST /api/contact; GET/POST /api/materials; GET/POST /api/events; POST /api/events/:id/join.

## Deployment

Dua Vercel projects, root client dan server. Proxy Next /api menuju backend. MongoDB Atlas untuk database eksternal. Domain client menjadi origin dan callback Discord. Tidak ada deployment sebelum preview localhost ditinjau.

## Batas versi awal

Belum ada edit/hapus materi, file upload materi, penilaian ujian, notifikasi kalender, roster mentor individual, atau katalog seragam aktual. Memerlukan materi dan aturan resmi Diklat. Alur surat/kartu adalah SOP simulasi RP, bukan protokol klinis.
