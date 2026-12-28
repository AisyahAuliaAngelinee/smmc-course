# Sprint 01 — Learning portal foundation

Tanggal: 19–25 Desember 2026. Status: selesai; sisa pekerjaannya dituntaskan di [Sprint 02](SPRINT-02.md).

## Implementasi sumber

- Client Next App Router terpisah dari server NestJS.
- Dashboard responsif emerald/navy; logo pulse; course; dialog materi; pencarian.
- Transkripsi kartu sehat, perpanjangan, dan surat kesehatan dari gambar pengguna.
- Appointment murid/pengelola, kalender bulanan, penerbitan agenda dan pendaftaran peserta, penyimpanan demo lokal.
- OAuth Discord, role gate backend, contact Direksi, API appointment MongoDB.
- Excalidraw lokal, integrasi URL Human Atlas dan skrip pemasangan aset.
- Environment template tanpa secret, environment lokal di-ignore, spesifikasi dan panduan setup.

## Perbaikan setelah rilis awal (23–25 Desember)

- Dev server client berjalan di localhost agar sesuai dengan CLIENT_ORIGIN dan redirect URI Discord.
- Kegagalan login Discord kembali ke portal dengan pesan, bukan JSON mentah.
- Kalender menampilkan jumlah peserta dan menolak pendaftaran pada agenda yang penuh.
- Pindah dari npm ke pnpm dengan lockfile per folder.
- Server dibangun sebagai ES module sesuai NestJS 12.
- Hasil build Human Atlas 3D tidak ikut disimpan di git.

## Validasi

Pada 19 Desember, instalasi npm, preview localhost, dan penulisan .git terblokir oleh lingkungan pengerjaan; hanya empat pengujian kebijakan akses dan tanggal yang dapat dijalankan. Pada 23 Desember, typecheck, build, dan pengujian server lulus, dan server dapat dijalankan.

## Status acceptance

| Kriteria                                          | Status  | Diselesaikan di |
| ------------------------------------------------- | ------- | --------------- |
| Instalasi dependency, typecheck, dan build server | Selesai | Sprint 01       |
| Repository GitHub                                 | Selesai | Sprint 01       |
| Build client dan preview browser desktop/ponsel   | Selesai | Sprint 02       |
| Login Discord nyata dan koneksi MongoDB           | Selesai | Sprint 02       |
| Aset Human Atlas 3D                               | Selesai | Sprint 02       |
| Deployment                                        | Selesai | Sprint 02       |
| Pesan ke chat-ooc lewat bot Discord               | Terbuka | Menunggu bot    |

## Commit utama

| Commit  | Isi                                                |
| ------- | -------------------------------------------------- |
| b6330d5 | Repository dan pengabaian file rahasia             |
| b293759 | Portal, kalender, dan studio anotasi               |
| 26e0f38 | Akses Discord dan API appointment                  |
| c9bd0ff | Spesifikasi dan panduan setup                      |
| 88af2f2 | Perbaikan origin, progres belajar, dan pesan login |
| 18c7b60 | Migrasi ke pnpm                                    |
| 27648e6 | Server sebagai ES module                           |
| 5dcb4df | Pengabaian hasil build atlas                       |
