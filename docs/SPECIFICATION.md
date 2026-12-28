# SMMC Course — Spesifikasi Webapp

## Produk

Portal pembelajaran GTA RP Rumah Sakit Satu Mimpi. Antarmuka tersedia dalam bahasa Indonesia (bawaan) dan Inggris serta mode terang (bawaan) dan gelap; pilihan disimpan di browser. Isi yang ditulis pengguna dan nilai di database tidak diterjemahkan. Identitas visual emerald #1F7A63, navy #081C2D, soft white #F5F7FA, cool gray #9AA3A8. Referensi gambar tidak menyebut nama font; Manrope untuk judul dan DM Sans untuk teks dipilih sebagai padanan visual.

## Pengguna dan akses

- Tamu: semua fitur terbuka tanpa login (course, materi, appointment, calendar, anatomi, kanvas, hubungi Direksi). Dikenali lewat cookie tamu; hanya melihat dan membatalkan appointment miliknya di browser yang sama. Nama wajib diisi saat membuat appointment.
- Diklat: DIREKSI atau Staff Management, dengan hak pengelola yang sama. Login ditolak bagi pengguna tanpa salah satu role tersebut. Wajib login untuk membuat, mengubah, dan menghapus course, materi, pengumuman, agenda, dan appointment. Hapus selalu meminta konfirmasi.
- Role, nama per-server, dan foto profil dibaca saat login melalui izin guilds.members.read milik pengguna (tanpa bot) dan diperiksa ulang paling lama setiap 5 menit; pengguna yang kehilangan role otomatis keluar. Portal menampilkan role tertinggi (Direksi, lalu Staff Management). Tombol "Untuk Diklat" membuka halaman /login yang berisi login Discord dan tautan Hubungi Direksi; bila NEXT_PUBLIC_DEMO_MODE=true login hanya mengganti tampilan simulasi dan tidak memberikan otorisasi backend.
- Permohonan akses: form Nama / Role, bot mengirim ke channel chat-ooc dengan mention terbatas pada role DIREKSI. Maksimal satu permohonan per lima menit per pengunjung dan satu per 30 detik untuk seluruh portal. Form role merupakan permohonan, bukan pemberian hak akses.

## Modul

1. Overview: hero pembelajaran, empat jenjang course, kalender kecil dengan agenda terdekat, panduan operasional.
2. Course: Trainee, Koas (Co-ass), Dokter Umum (General Practitioner/GP), Dokter Spesialis (Specialist Physician), serta Pembelajaran Umum, SOP, Seragam, Regulasi Harga, dan Struktur Organisasi; pencarian di halaman course dan di navbar (halaman, course, topik, panduan, materi); tiap course dibuka sebagai halaman kartu modul dengan breadcrumb (Course > Trainee); panduan kartu dan surat dari referensi. Panduan Kartu Kesehatan memiliki tab buat baru dan update, Mekanisme Penanganan Pasien memiliki tab revive dan treatment; setiap langkah pada kedua panduan itu dan Surat Kesehatan memiliki tempat gambar. Diklat dapat menambah materi (judul, isi, tautan opsional) yang langsung terbit untuk umum. Diklat juga dapat menambah, mengubah, dan menghapus course, termasuk course bawaan; menghapus course ikut menyembunyikan materi di dalamnya, sedangkan panduan bersama tetap tampil di Ringkasan. Setiap kartu course, materi, dan panduan memiliki menu titik tiga (Ubah, Hapus) dan checkbox untuk menghapus beberapa sekaligus, dengan persetujuan lewat popup. Deskripsi course, isi materi, dan isi pengumuman boleh kosong.
3. Appointment (disembunyikan sementara dari tampilan lewat client/lib/features.ts; API tetap ada): pengajuan pembelajaran, konsultasi, atau ujian kenaikan; murid melihat data sendiri; pengelola melihat dan memutuskan pengajuan. Slot satu jam, WIB, maksimal setahun mendatang, unik per mentor/tanggal/jam. Pengajuan anggota (Staff Management atau Direksi) langsung mengunci slot; pengajuan tamu dan akun tanpa role baru mengunci slot saat disetujui. Selain pengelola, tiap pengunjung maksimal tiga pengajuan menunggu; pengajuan tamu dibatasi 30 per jam untuk seluruh portal.
4. Calendar: tampilan bulanan event, navigasi bulan. Diklat dapat menerbitkan, mengubah, dan menghapus event dengan deskripsi opsional, jam dan menit bebas, ikon, dan warna sendiri, lewat tombol Buat event atau tombol + pada tanggal. Event dibuka dalam popup berisi hitung mundur, tautan ke Google Calendar, dan navigasi ke event lain. Pendaftaran peserta tidak ditampilkan; API-nya tetap ada.
5. Anatomy: iframe viewer Human Atlas 3D dari URL terkonfigurasi. Skrip integrasi menyalin hasil build upstream beserta atribusi. Aset belum tersedia sampai proses unduh/build selesai. Teks viewer diterjemahkan di iframe mengikuti bahasa portal selama viewer berada di origin yang sama; nama struktur memakai istilah Inggris/Latin.
6. Kanvas (tombolnya disembunyikan sementara lewat client/lib/features.ts): Excalidraw (MIT), gambar bebas, objek, teks, impor/ekspor; penyimpanan browser. Belum kolaboratif atau tersimpan MongoDB.
7. Pengumuman: menu di sidebar; Diklat menerbitkan judul dan isi yang langsung terlihat oleh semua pengunjung, terbaru lebih dulu. Halamannya berupa tabel (judul, deskripsi singkat, waktu dibuat, tombol Detail, serta checkbox dan menu Ubah/Hapus bagi Diklat). Overview menampilkan sorotan pengumuman di bagian paling atas; semua pengumuman dapat dibuka dari sana.

Tab dan setiap langkah panduan dapat dilipat, baik saat dibaca maupun di form materi.

Hasil setiap tindakan tambah, ubah, hapus, login, dan logout muncul sebagai pemberitahuan di kanan bawah.

Setiap halaman memiliki alamat sendiri (misalnya `/course/trainee`), sehingga refresh dan tombol Back browser tetap berada di halaman yang benar.

## Data MongoDB

Diakses melalui Mongoose; skema tiap koleksi berada di `server/src/**/*.model.ts`.

courses (course buatan Diklat dan perubahan atas course bawaan; yang dihapus ditandai hidden), materials (materi Diklat beserta tab dan langkah bergambar; modul bawaan disimpan dengan ID builtin-* beserta terjemahan Inggris di kolom en, yang dihapus ditandai hidden), images (gambar langkah maksimal 2 MB, diperkecil di browser, dan file lampiran maksimal 4 MB, 10 per materi; yang tidak dipakai dibuang setelah satu hari), announcements (pengumuman Diklat), events (deskripsi dan peserta, pendaftaran atomik), sessions (TTL 8 jam), oauth (TTL 10 menit), limits (TTL), appointments (unique partial index pada slot active). Session cookie HttpOnly, SameSite=Lax, Secure production; pemeriksaan Origin pada mutasi. OAuth state sekali pakai. Token bot/secret hanya di backend; access token Discord disimpan terenkripsi dengan kunci dari cookie sesi.

## API

GET /api/health; GET /api/auth/discord; GET /api/auth/callback; GET /api/me; POST /api/logout; GET/POST /api/appointments; PATCH/PUT/DELETE /api/appointments/:id; POST /api/contact; GET/POST /api/courses; PUT/DELETE /api/courses/:id; GET/POST /api/materials; PUT/DELETE /api/materials/:id; POST /api/images; GET /api/images/:id; POST /api/files; GET /api/files/:id; GET/POST /api/announcements; PUT/DELETE /api/announcements/:id; GET/POST /api/events; PUT/DELETE /api/events/:id; POST /api/events/:id/join.

## Deployment

Dua Vercel projects, root client dan server. Proxy Next /api menuju backend. MongoDB Atlas untuk database eksternal. Domain client menjadi origin dan callback Discord. Tidak ada deployment sebelum preview localhost ditinjau.

## Batas versi awal

Course dan modul bawaan yang dihapus belum dapat dipulihkan dari portal. Belum ada penilaian ujian, notifikasi kalender, roster mentor individual, atau katalog seragam aktual. Memerlukan materi dan aturan resmi Diklat. Alur surat/kartu adalah SOP simulasi RP, bukan protokol klinis.
