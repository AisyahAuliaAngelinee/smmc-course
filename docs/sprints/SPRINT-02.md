# Sprint 02 — Rilis produksi dan pengelolaan konten

Tanggal: 28–29 Desember 2026. Status: selesai dan live di https://smmc-course.vercel.app.

Tujuan: portal dapat dipakai umum, dan Diklat dapat mengelola seluruh isinya tanpa mengubah kode.

## Hasil

### Fondasi dan deployment

- Server dipecah menjadi modul MVC per fitur dan memakai Mongoose, dengan pengujian API terhadap MongoDB sementara.
- Client dan server berjalan di dua project Vercel yang otomatis di-deploy dari `main`, dengan MongoDB Atlas.
- Human Atlas 3D dibangun dari versi yang dikunci saat deployment.

### Akses

- Login Discord tanpa bot, hanya untuk role Direksi atau Staff Management dengan hak yang sama.
- Nama, foto, dan role mengikuti profil pengguna di server Discord.

### Tampilan

- Bahasa Indonesia dan Inggris, mode terang dan gelap, serta sidebar yang dapat diciutkan.
- Setiap halaman memiliki alamat sendiri, sehingga refresh dan tombol Back tetap benar.
- Pencarian di navbar dan kalender kecil di Ringkasan.
- Select, popup, kalender, serta pemilih tanggal dan waktu bergaya shadcn/ui dengan animasi.
- Pemberitahuan di kanan bawah untuk tambah, ubah, hapus, login, dan logout.

### Course dan materi

- Lima course pengetahuan rumah sakit, kartu modul, dan panduan pasien dengan tab revive dan treatment.
- Tambah, ubah, dan hapus untuk course dan materi, termasuk bawaan.
- Langkah bergambar lewat drag and drop atau tautan, lampiran yang dapat diunduh, serta tab dan langkah yang dapat dilipat.
- Menu titik tiga dan checkbox di setiap kartu; hapus selalu disetujui lewat popup.
- Pilihan ikon dan warna course dengan pratinjau.

### Pengumuman

- Sorotan di bagian paling atas Ringkasan.
- Halaman tabel berisi judul, deskripsi singkat, waktu dibuat, dan tombol Detail.

### Kalender

- Event dengan jam dan menit bebas, deskripsi opsional, ikon, dan warna sendiri.
- Popup event berisi hitung mundur, tautan ke Google Calendar, dan navigasi ke event lain.

## Perubahan keputusan

- Appointment, kanvas anotasi, dan tautan GitHub di halaman Anatomi disembunyikan sementara lewat `client/lib/features.ts`. API appointment tetap ada.
- Pendaftaran dan jumlah peserta event tidak lagi ditampilkan; API pendaftarannya tetap ada.
- Jenis dan kapasitas event, estimasi waktu belajar, dan rencana jumlah materi dihapus.

## Validasi

- 28 pengujian server lulus; typecheck dan build client serta server berhasil.
- Alur pengumuman, event, course, materi, login, dan logout diuji di Chrome dengan database sementara. Tampilan utama diperiksa di desktop, ponsel, dan mode gelap.
- Situs live diperiksa sebagai tamu: halaman terbuka normal dan permintaan tambah data tanpa login ditolak.
- Fitur pengelolaan di situs live dicoba langsung dengan akun Diklat dan berhasil.

## Belum selesai

- Hubungi Direksi belum dapat mengirim pesan karena bot Discord harus diundang admin server.
- Course dan modul bawaan yang dihapus belum dapat dipulihkan dari portal.
- Pengujian tampilan otomatis belum disimpan di repository.
- Sebagian modul masih menunggu materi resmi Diklat.

## Commit utama

| Commit           | Isi                                                            |
| ---------------- | -------------------------------------------------------------- |
| 064de65          | Server MVC dan Mongoose                                        |
| a26d790          | Bahasa, tema, halaman login, dan kalender kecil                |
| 3bb7487, 00493a9 | Deployment Vercel dan Human Atlas 3D                           |
| 654b721, 9751a04 | Pengumuman, halaman course, dan pencarian                      |
| ddabe14, 71252d9 | Panduan pasien dan kartu modul                                 |
| 1333e36          | Login Discord tanpa bot                                        |
| 9cb664b          | Pengelolaan konten dari portal dan profil Discord              |
| 7a49983, 4b9755d | Gambar langkah, lampiran, dan tab yang dapat dilipat           |
| 3db36b1, a0633f3 | Pengelolaan course, menu kartu, dan hapus sekaligus            |
| 5687623          | Event interaktif, pemberitahuan, sorotan, dan tabel pengumuman |
| 3fa1d76          | Detail dan deskripsi pengumuman, langkah yang dapat dilipat    |
