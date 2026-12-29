# SMMC Course — Spesifikasi Webapp

## Produk

Portal pembelajaran GTA RP Rumah Sakit Satu Mimpi. Antarmuka tersedia dalam bahasa Indonesia (bawaan) dan Inggris serta mode terang (bawaan) dan gelap; pilihan disimpan di browser. Course, materi, pengumuman, dan event ditulis dalam bahasa Indonesia dan menyimpan versi Inggris yang tampil saat bahasa diganti. Versi Inggris diterjemahkan otomatis saat disimpan oleh penerjemah bawaan Chrome di komputer, atau diisi sendiri; tanpa keduanya, teks Indonesia tampil di kedua bahasa. Isi appointment tidak diterjemahkan. Identitas visual emerald #1F7A63, navy #081C2D, soft white #F5F7FA, cool gray #9AA3A8. Referensi gambar tidak menyebut nama font; Manrope untuk judul dan DM Sans untuk teks dipilih sebagai padanan visual.

## Pengguna dan akses

- Tamu: course, materi, pengumuman, kalender, anatomi, dan Hubungi Direksi terbuka tanpa login. Pada appointment (saat ini disembunyikan), tamu dikenali lewat cookie, wajib mengisi nama, serta hanya melihat dan membatalkan pengajuannya sendiri di browser yang sama.
- Diklat: DIREKSI atau Staff Management, dengan hak pengelola yang sama. Login ditolak bagi pengguna tanpa salah satu role tersebut. Wajib login untuk membuat, mengubah, dan menghapus course, materi, pengumuman, event, dan appointment. Hapus selalu meminta konfirmasi.
- Role, nama per-server, dan foto profil dibaca saat login melalui izin guilds.members.read milik pengguna (tanpa bot) dan diperiksa ulang paling lama setiap 5 menit; pengguna yang kehilangan role otomatis keluar. Portal menampilkan role tertinggi (Direksi, lalu Staff Management). Tombol "Untuk Diklat" membuka halaman /login yang berisi login Discord dan tautan Hubungi Direksi. Di HP, login membuka aplikasi Discord agar tidak terkena captcha, dengan login lewat browser sebagai cadangan; bila NEXT_PUBLIC_DEMO_MODE=true login hanya mengganti tampilan simulasi dan tidak memberikan otorisasi backend.
- Permohonan akses: form Nama / Role, bot mengirim ke channel chat-ooc dengan mention terbatas pada role DIREKSI. Maksimal satu permohonan per lima menit per pengunjung dan satu per 30 detik untuk seluruh portal. Form role merupakan permohonan, bukan pemberian hak akses. Memerlukan bot Discord yang belum dipasang, sehingga pengiriman belum berfungsi di produksi.

## Modul

1. Ringkasan: sorotan pengumuman, hero pembelajaran, jumlah jenjang dan event mendatang, course jenjang karier, panduan sehari-hari, dan kalender kecil dengan agenda terdekat.
2. Course dan materi:
   - Bawaan: Trainee, Koas (Co-ass), Dokter Umum (General Practitioner/GP), Dokter Spesialis (Specialist Physician), Pembelajaran Umum, SOP, Seragam, Regulasi Harga, dan Struktur Organisasi. Diklat dapat mengubah atau menghapusnya, jadi isi di situs bisa berbeda.
   - Tiap course dibuka sebagai halaman kartu modul dengan breadcrumb (Course > Trainee). Pencarian tersedia di halaman course dan di navbar (halaman, course, panduan, materi).
   - Course memiliki judul, label kategori, deskripsi opsional, kelompok, ikon, dan warna. Menghapus course ikut menyembunyikan materi di dalamnya, sedangkan panduan bersama tetap tampil di Ringkasan.
   - Materi memiliki judul, isi opsional, hingga 10 gambar, ikon, warna (bawaannya mengikuti course), tautan opsional, hingga 10 file lampiran, dan hingga 4 tab berisi masing-masing 30 langkah. Langkah dapat diberi gambar lewat drag and drop atau tautan. Tab dan langkah dapat dilipat, baik saat dibaca maupun di form.
   - Panduan Kartu Kesehatan memiliki tab buat baru dan update; Mekanisme Penanganan Pasien memiliki tab revive dan treatment.
   - Setiap kartu memiliki menu titik tiga (Ubah, Hapus) dan checkbox untuk menghapus beberapa sekaligus, dengan persetujuan lewat popup.
3. Appointment (disembunyikan sementara dari tampilan lewat client/lib/features.ts; API tetap ada): pengajuan pembelajaran, konsultasi, atau ujian kenaikan; murid melihat data sendiri; pengelola melihat dan memutuskan pengajuan. Slot satu jam, WIB, maksimal setahun mendatang, unik per mentor/tanggal/jam. Pengajuan anggota (Staff Management atau Direksi) langsung mengunci slot; pengajuan tamu dan akun tanpa role baru mengunci slot saat disetujui. Selain pengelola, tiap pengunjung maksimal tiga pengajuan menunggu; pengajuan tamu dibatasi 30 per jam untuk seluruh portal.
4. Kalender: tampilan bulanan event, navigasi bulan. Diklat dapat menerbitkan, mengubah, dan menghapus event dengan deskripsi opsional, jam dan menit bebas, ikon, dan warna sendiri, lewat tombol Buat event atau tombol + pada tanggal. Event dibuka dalam popup berisi hitung mundur, tautan ke Google Calendar, dan navigasi ke event lain. Pendaftaran peserta tidak ditampilkan; API-nya tetap ada.
5. Anatomi 3D: iframe viewer Human Atlas 3D dari URL terkonfigurasi, dibangun dari versi upstream yang dikunci pada setiap deployment client beserta atribusinya. Teks viewer diterjemahkan di iframe mengikuti bahasa portal selama viewer berada di origin yang sama; nama struktur memakai istilah Inggris/Latin.
6. Kanvas (tombolnya disembunyikan sementara lewat client/lib/features.ts): Excalidraw (MIT), gambar bebas, objek, teks, impor/ekspor; penyimpanan browser. Belum kolaboratif atau tersimpan MongoDB.
7. Pengumuman: menu di sidebar; Diklat menerbitkan judul dan isi yang langsung terlihat oleh semua pengunjung, terbaru lebih dulu. Halamannya berupa tabel (judul, deskripsi singkat, waktu dibuat, tombol Detail, serta checkbox dan menu Ubah/Hapus bagi Diklat). Ringkasan menampilkan sorotan pengumuman di bagian paling atas; semua pengumuman dapat dibuka dari sana.

Hasil setiap tindakan tambah, ubah, hapus, login, dan logout muncul sebagai pemberitahuan di kanan bawah.

Setiap halaman memiliki alamat sendiri (misalnya `/course/trainee`), sehingga refresh dan tombol Back browser tetap berada di halaman yang benar.

## Data MongoDB

Diakses melalui Mongoose; skema tiap koleksi berada di `server/src/**/*.model.ts`.

courses (course buatan Diklat dan perubahan atas course bawaan; yang dihapus ditandai hidden), materials (materi Diklat beserta tab dan langkah bergambar; modul bawaan disimpan dengan ID builtin-*, yang dihapus ditandai hidden), images (gambar materi dan langkah maksimal 2 MB, diperkecil di browser, dan file lampiran maksimal 4 MB, 10 per materi; yang tidak dipakai dibuang setelah satu hari), announcements (pengumuman Diklat), events (deskripsi, waktu WIB, ikon, warna, dan peserta; pendaftaran atomik), sessions (TTL 8 jam), oauth (TTL 10 menit), limits (TTL), appointments (unique partial index pada slot active). Session cookie HttpOnly, SameSite=Lax, Secure production; pemeriksaan Origin pada mutasi. Terjemahan Inggris courses, materials, announcements, dan events berada di kolom en. OAuth state sekali pakai; bila aplikasi Discord kembali ke browser lain, pengguna diminta menekan tombol login sekali lagi di browser itu. Token bot/secret hanya di backend; access token Discord disimpan terenkripsi dengan kunci dari cookie sesi.

## API

GET /api/health; GET /api/auth/discord; GET /api/auth/discord/url; GET /api/auth/callback; GET /api/me; POST /api/logout; GET/POST /api/appointments; PATCH/PUT/DELETE /api/appointments/:id; POST /api/contact; GET/POST /api/courses; PUT/DELETE /api/courses/:id; GET/POST /api/materials; PUT/DELETE /api/materials/:id; POST /api/images; GET /api/images/:id; POST /api/files; GET /api/files/:id; GET/POST /api/announcements; PUT/DELETE /api/announcements/:id; GET/POST /api/events; PUT/DELETE /api/events/:id; POST /api/events/:id/join.

## Deployment

Dua project Vercel: client (https://smmc-course.vercel.app) dan server, keduanya otomatis di-deploy dari branch `main`. Proxy Next /api menuju backend. Database memakai MongoDB Atlas. Domain client menjadi origin dan callback Discord.

## Batas saat ini

- Course dan modul bawaan yang dihapus belum dapat dipulihkan dari portal.
- Hubungi Direksi menunggu bot Discord yang diundang admin server.
- Belum ada penilaian ujian, notifikasi kalender, roster mentor individual, atau katalog seragam aktual.
- Belum ada pengujian tampilan otomatis di repository.
- Materi dan aturan resmi masih perlu dilengkapi Diklat. Alur surat/kartu adalah SOP simulasi RP, bukan protokol klinis.
