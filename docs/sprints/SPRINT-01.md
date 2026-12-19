# Sprint 01 — Learning portal foundation

Tanggal: 19 Desember 2026.

## Implementasi sumber

- Client Next App Router terpisah dari server NestJS.
- Dashboard responsif emerald/navy; logo pulse; course; dialog materi; pencarian.
- Transkripsi kartu sehat, perpanjangan, dan surat kesehatan dari gambar pengguna.
- Appointment murid/pengelola, kalender bulanan, penerbitan agenda dan pendaftaran peserta, penyimpanan demo lokal.
- OAuth Discord, role gate backend, contact Direksi, API appointment MongoDB.
- Excalidraw lokal, integrasi URL Human Atlas dan skrip pemasangan aset.
- Environment template tanpa secret, environment lokal di-ignore, spesifikasi dan panduan setup.

## Validasi

- Empat pengujian kebijakan akses dan tanggal lulus.
- Instalasi normal npm terblokir DNS pada lingkungan eksekusi.
- Port localhost ditolak EPERM oleh sandbox; preview belum dapat dijalankan.
- Git init di workspace ditolak karena .git read-only.
- gh lokal memiliki token invalid. Repository privat berhasil dibuat melalui GitHub web; client dan server sudah disinkronkan melalui GitHub connector. .git lokal tetap belum dapat ditulis.

## Acceptance yang masih terbuka

- Instalasi dependency lengkap, typecheck dan build client/server.
- Preview localhost desktop/mobile dan pengujian interaksi browser.
- Uji OAuth nyata dengan bot, role ID, channel ID, dan MongoDB.
- Sinkronisasi repository GitHub dan topics (status akhir pada README).
- Unduh dan uji aset Human Atlas 3D.
- Deployment setelah preview berhasil.

## Usulan commit terpisah

1. feat(sprint-01): scaffold SMMC client and server
2. feat(sprint-01): add learning portal and reference guides
3. feat(sprint-01): add Discord access and appointment API
4. docs(sprint-01): document setup scope and verification

Commit terverifikasi di main: b6330d5 (ignore secrets), b293759 (client portal), 26e0f38 (Discord dan MongoDB API). Dokumentasi dan penyempurnaan dilanjutkan dalam commit berikutnya.

## Hasil build tambahan

Typecheck client sebelum integrasi Animate UI berhasil. Build dari cache tidak lengkap gagal (dependency Excalidraw dan parser). Typecheck akhir menunggu paket Animate UI. Build server menunggu dependency MongoDB. Paket target diperbarui ke Next ^16.5.3 dan Nest ^12.7.2 berdasarkan dokumentasi/registry yang tersedia; lockfile belum dibuat karena instalasi registry belum berhasil.
