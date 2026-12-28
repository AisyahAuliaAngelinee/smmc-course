export const courses = [
  {
    id: "trainee",
    title: "Trainee",
    category: "Fondasi medis",
    desc: "Langkah pertama menjadi tenaga medis yang profesional dan penuh empati.",
    lessons: 8,
    duration: "2 jam 40 menit",
    color: "mint",
    icon: "stethoscope",
    topics: [
      "Orientasi Rumah Sakit Satu Mimpi",
      "Etika & komunikasi pasien",
      "Pembuatan kartu sehat",
      "Pembuatan surat kesehatan",
    ],
  },
  {
    id: "student",
    title: "Medical Student",
    category: "Keterampilan klinis",
    desc: "Bangun keterampilan pemeriksaan dan pemahaman dasar pelayanan pasien.",
    lessons: 12,
    duration: "4 jam 15 menit",
    color: "blue",
    icon: "heart",
    topics: [
      "Anamnesis terstruktur",
      "Pengenalan pemeriksaan fisik",
      "Dokumentasi pasien",
      "Diskusi kasus bersama FTO",
    ],
  },
  {
    id: "gp",
    title: "General Practitioner",
    category: "Praktik & penalaran",
    desc: "Kembangkan penalaran klinis melalui diskusi kasus dan pembelajaran terarah.",
    lessons: 16,
    duration: "6 jam 20 menit",
    color: "peach",
    icon: "clipboard",
    topics: [
      "Pendekatan kasus",
      "Komunikasi antar tim",
      "Penyusunan laporan",
      "Evaluasi kompetensi",
    ],
  },
  {
    id: "specialist",
    title: "Specialist",
    category: "Pembelajaran lanjutan",
    desc: "Perdalam bidang pilihan dan bagikan pengetahuan bersama tim spesialis.",
    lessons: 10,
    duration: "5 jam 30 menit",
    color: "lavender",
    icon: "brain",
    topics: [
      "Pemilihan bidang spesialis",
      "Forum kasus",
      "Mentoring",
      "Presentasi akhir",
    ],
  },
];
export const guides = [
  {
    id: "card",
    title: "Pembuatan kartu sehat",
    subtitle: "Identitas, verifikasi, dan billing",
    icon: "card",
    steps: [
      ["Verifikasi identitas", "Minta pasien menunjukkan KTP yang valid."],
      ["Buka layanan kartu", "Mendekat ke warlok, lalu pilih “Buat Kartu”."],
      ["Pilih pasien", "Pilih “kantong pasien”."],
      ["Atur masa berlaku", "Sesuaikan tanggal masa berlaku selama 14 hari."],
      ["Buat kartu", "Klik “Buat Kartu”."],
      [
        "Verifikasi oleh pasien",
        "Minta pasien mengecek kembali kartu dan pastikan data benar.",
      ],
      ["Billing", "Lakukan billing setelah kartu diverifikasi."],
    ],
    extra:
      "Perpanjangan: minta kartu sehat lama → Manage Kartu → cari nama pasien → atur masa berlaku 14 hari → perbarui foto jika diperlukan → Buat → verifikasi pasien → billing.",
  },
  {
    id: "letter",
    title: "Pembuatan surat kesehatan",
    subtitle: "Panduan pemeriksaan hingga dokumen",
    icon: "clipboard",
    steps: [
      [
        "Registrasi pasien",
        "Website Utama → Loket Pelayanan → Pembuatan Surat Kesehatan. Lampirkan kartu sehat dan verifikasi data pasien.",
      ],
      [
        "Persiapan pemeriksaan",
        "Arahkan pasien ke ruang pemeriksaan. Minta melepaskan perhiasan atau benda yang mengganggu, menyimpan barang dengan aman, dan melepas pakaian sesuai kebutuhan pemeriksaan.",
      ],
      [
        "Pengukuran antropometri",
        "Minta pasien berdiri di timbangan. Catat berat badan dan tinggi badan.",
      ],
      [
        "Pemeriksaan fisik",
        "Arahkan pasien berbaring dan gunakan pendekatan komunikasi (mantra mechanic). Anamnesis: riwayat sakit 1–3 hari terakhir, riwayat jatuh, dan operasi. TTV pada referensi: denyut jantung, denyut nadi, frekuensi napas, suhu tubuh, SpO₂. Pemeriksaan lanjutan: respons mental, motorik (ketuk lutut perlahan), dan pupil menggunakan flashlight.",
      ],
      [
        "Pemeriksaan tambahan",
        "Minta pasien berdiri. Tanyakan riwayat rabun jauh/dekat. Untuk simulasi tes warna pada referensi, minta pasien menyebutkan 3–5 benda di ruangan beserta warnanya.",
      ],
      [
        "Pembuatan surat",
        "F1 → Issue Dokumen → New Document → Surat Kesehatan. Isi biodata sesuai loket dan hasil pemeriksaan. Periksa biodata, tanggal pembuatan, masa berlaku 7 hari. Beri tanda tangan dan simpan.",
      ],
      [
        "Verifikasi pasien",
        "Pasien membuka F1 → Dokumen → Copy Dokumen. Pastikan seluruh data sudah benar.",
      ],
      ["Billing", "Setelah data valid, lanjutkan proses billing pasien."],
    ],
    extra:
      "Transkripsi alur operasional GTA RP dari gambar pengguna. Selalu komunikatif dan profesional; pastikan akurasi sebelum finalisasi. Tes warna pada referensi bukan pemeriksaan buta warna klinis terstandar.",
  },
  {
    id: "uniform",
    title: "Katalog seragam duty",
    subtitle: "Identitas profesional tim SMMC",
    icon: "shirt",
    steps: [
      [
        "Seragam resmi",
        "Katalog menunggu foto dan ketentuan resmi dari Diklat.",
      ],
      [
        "Identitas petugas",
        "Pastikan identitas dan atribut mengikuti ketentuan rumah sakit.",
      ],
    ],
    extra: "Belum ada foto atau ketentuan seragam resmi yang diberikan.",
  },
  {
    id: "news",
    title: "Berita & informasi medis",
    subtitle: "Informasi terbaru dari Diklat",
    icon: "news",
    steps: [
      [
        "Ruang informasi Diklat",
        "Pengumuman pelatihan, materi, dan kegiatan akan diterbitkan oleh tim Diklat.",
      ],
    ],
    extra: "Belum ada berita resmi yang diterbitkan.",
  },
];
export type Appointment = {
  id: string;
  title: string;
  type: string;
  date: string;
  time: string;
  mentor: string;
  status: string;
  name?: string;
};
export type Material = {
  id: string;
  courseId: string;
  title: string;
  content: string;
  link?: string;
};
export const demoAppointments: Appointment[] = [
  {
    id: "demo-1",
    title: "Orientasi & komunikasi pasien",
    type: "Pembelajaran",
    date: "2026-12-21",
    time: "19:00",
    mentor: "Tim Diklat",
    status: "Disetujui",
  },
  {
    id: "demo-2",
    title: "Evaluasi kompetensi Trainee",
    type: "Ujian kenaikan jabatan",
    date: "2026-12-23",
    time: "20:00",
    mentor: "Tim FTO",
    status: "Menunggu",
  },
];
