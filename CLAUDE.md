# SMMC Course

## Format laporan perubahan (wajib)

Setiap kali ada file yang dibuat, diubah, atau dihapus, akhiri jawaban dengan daftar perubahan berikut, sekecil apa pun perubahannya:

| File | Baris | Jenis | Perubahan |
| --- | --- | --- | --- |
| [portal.tsx](client/components/portal.tsx#L120-L134) | 120-134 | Improvement | Apa yang berubah dan alasannya |

Aturan:

- Satu baris tabel untuk setiap bagian yang berubah. Jika satu file berubah di beberapa tempat, tulis masing-masing.
- Nomor baris mengacu pada file setelah semua perubahan selesai. Periksa dengan `git diff -U0` atau `grep -n`, jangan diperkirakan.
- File ditulis sebagai tautan relatif dari root repo, lengkap dengan nomor barisnya.
- Jenis: Baru, Perbaikan (bug), Improvement, atau Hapus.
- Untuk kode yang dihapus, tulis nomor baris lama dengan keterangan "(lama)".
- Laporkan hanya perubahan dari tugas ini. Perubahan lain yang belum di-commit tidak ikut dilaporkan sebagai hasil kerja.
- Jika tidak ada file yang berubah, tulis "Tidak ada file yang berubah."
- Saat baru mengusulkan improvement, sebutkan juga file dan baris yang akan terpengaruh.
