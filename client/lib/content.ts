export type Text = { id: string; en: string };
type Topic = Text & { guide?: string };
const L = (id: string, en: string): Text => ({ id, en });
export const courses = [
  {
    id: "trainee",
    title: "Trainee",
    category: L("Fondasi medis", "Medical foundations"),
    desc: L(
      "Langkah pertama menjadi tenaga medis yang profesional dan penuh empati.",
      "The first step toward becoming a professional, empathetic medic.",
    ),
    lessons: 8,
    duration: L("2 jam 40 menit", "2 h 40 min"),
    color: "mint",
    icon: "stethoscope",
    topics: <Topic[]>[
      L("Orientasi Rumah Sakit Satu Mimpi", "Satu Mimpi Hospital orientation"),
      L("Etika & komunikasi pasien", "Ethics & patient communication"),
      {
        ...L("Pembuatan kartu sehat", "Issuing a health card"),
        guide: "card",
      },
      {
        ...L("Pembuatan surat kesehatan", "Issuing a health certificate"),
        guide: "letter",
      },
    ],
  },
  {
    id: "student",
    title: "Medical Student",
    category: L("Keterampilan klinis", "Clinical skills"),
    desc: L(
      "Bangun keterampilan pemeriksaan dan pemahaman dasar pelayanan pasien.",
      "Build examination skills and a basic understanding of patient care.",
    ),
    lessons: 12,
    duration: L("4 jam 15 menit", "4 h 15 min"),
    color: "blue",
    icon: "heart",
    topics: <Topic[]>[
      L("Anamnesis terstruktur", "Structured history taking"),
      L("Pengenalan pemeriksaan fisik", "Introduction to physical examination"),
      L("Dokumentasi pasien", "Patient documentation"),
      L("Diskusi kasus bersama FTO", "Case discussion with an FTO"),
    ],
  },
  {
    id: "gp",
    title: "General Practitioner",
    category: L("Praktik & penalaran", "Practice & reasoning"),
    desc: L(
      "Kembangkan penalaran klinis melalui diskusi kasus dan pembelajaran terarah.",
      "Develop clinical reasoning through case discussions and guided learning.",
    ),
    lessons: 16,
    duration: L("6 jam 20 menit", "6 h 20 min"),
    color: "peach",
    icon: "clipboard",
    topics: <Topic[]>[
      L("Pendekatan kasus", "Case approach"),
      L("Komunikasi antar tim", "Team communication"),
      L("Penyusunan laporan", "Report writing"),
      L("Evaluasi kompetensi", "Competency evaluation"),
    ],
  },
  {
    id: "specialist",
    title: "Specialist",
    category: L("Pembelajaran lanjutan", "Advanced learning"),
    desc: L(
      "Perdalam bidang pilihan dan bagikan pengetahuan bersama tim spesialis.",
      "Go deeper into your chosen field and share knowledge with the specialist team.",
    ),
    lessons: 10,
    duration: L("5 jam 30 menit", "5 h 30 min"),
    color: "lavender",
    icon: "brain",
    topics: <Topic[]>[
      L("Pemilihan bidang spesialis", "Choosing a specialty"),
      L("Forum kasus", "Case forum"),
      L("Mentoring", "Mentoring"),
      L("Presentasi akhir", "Final presentation"),
    ],
  },
];
export const guides = [
  {
    id: "card",
    title: L("Pembuatan kartu sehat", "Issuing a health card"),
    subtitle: L(
      "Identitas, verifikasi, dan billing",
      "Identity, verification and billing",
    ),
    icon: "card",
    steps: [
      [
        L("Verifikasi identitas", "Verify identity"),
        L(
          "Minta pasien menunjukkan KTP yang valid.",
          "Ask the patient to show a valid ID card (KTP).",
        ),
      ],
      [
        L("Buka layanan kartu", "Open the card service"),
        L(
          "Mendekat ke warlok, lalu pilih “Buat Kartu”.",
          "Approach the warlok, then choose “Buat Kartu” (Create Card).",
        ),
      ],
      [
        L("Pilih pasien", "Select the patient"),
        L(
          "Pilih “kantong pasien”.",
          "Choose “kantong pasien” (patient's pocket).",
        ),
      ],
      [
        L("Atur masa berlaku", "Set the validity period"),
        L(
          "Sesuaikan tanggal masa berlaku selama 14 hari.",
          "Set the validity to 14 days.",
        ),
      ],
      [
        L("Buat kartu", "Create the card"),
        L("Klik “Buat Kartu”.", "Click “Buat Kartu”."),
      ],
      [
        L("Verifikasi oleh pasien", "Patient verification"),
        L(
          "Minta pasien mengecek kembali kartu dan pastikan data benar.",
          "Ask the patient to double-check the card and confirm the details are correct.",
        ),
      ],
      [
        L("Billing", "Billing"),
        L(
          "Lakukan billing setelah kartu diverifikasi.",
          "Bill the patient once the card has been verified.",
        ),
      ],
    ],
    extra: L(
      "Perpanjangan: minta kartu sehat lama → Manage Kartu → cari nama pasien → atur masa berlaku 14 hari → perbarui foto jika diperlukan → Buat → verifikasi pasien → billing.",
      "Renewal: ask for the old health card → Manage Kartu → find the patient's name → set 14-day validity → update the photo if needed → Buat (Create) → patient verification → billing.",
    ),
  },
  {
    id: "letter",
    title: L("Pembuatan surat kesehatan", "Issuing a health certificate"),
    subtitle: L(
      "Panduan pemeriksaan hingga dokumen",
      "From examination to document",
    ),
    icon: "clipboard",
    steps: [
      [
        L("Registrasi pasien", "Patient registration"),
        L(
          "Website Utama → Loket Pelayanan → Pembuatan Surat Kesehatan. Lampirkan kartu sehat dan verifikasi data pasien.",
          "Main website → Loket Pelayanan (Service Counter) → Pembuatan Surat Kesehatan (Health Certificate). Attach the health card and verify the patient's details.",
        ),
      ],
      [
        L("Persiapan pemeriksaan", "Examination preparation"),
        L(
          "Arahkan pasien ke ruang pemeriksaan. Minta melepaskan perhiasan atau benda yang mengganggu, menyimpan barang dengan aman, dan melepas pakaian sesuai kebutuhan pemeriksaan.",
          "Guide the patient to the examination room. Ask them to remove jewellery or obstructing items, store belongings safely, and undress as needed for the examination.",
        ),
      ],
      [
        L("Pengukuran antropometri", "Anthropometric measurements"),
        L(
          "Minta pasien berdiri di timbangan. Catat berat badan dan tinggi badan.",
          "Ask the patient to stand on the scale. Record weight and height.",
        ),
      ],
      [
        L("Pemeriksaan fisik", "Physical examination"),
        L(
          "Arahkan pasien berbaring dan gunakan pendekatan komunikasi (mantra mechanic). Anamnesis: riwayat sakit 1–3 hari terakhir, riwayat jatuh, dan operasi. TTV pada referensi: denyut jantung, denyut nadi, frekuensi napas, suhu tubuh, SpO₂. Pemeriksaan lanjutan: respons mental, motorik (ketuk lutut perlahan), dan pupil menggunakan flashlight.",
          "Ask the patient to lie down and use the communication approach (mantra mechanic). History: illness in the last 1–3 days, falls and surgery. Vital signs in the reference: heart rate, pulse, respiratory rate, body temperature, SpO₂. Further checks: mental response, motor response (gently tap the knee), and pupils using a flashlight.",
        ),
      ],
      [
        L("Pemeriksaan tambahan", "Additional examination"),
        L(
          "Minta pasien berdiri. Tanyakan riwayat rabun jauh/dekat. Untuk simulasi tes warna pada referensi, minta pasien menyebutkan 3–5 benda di ruangan beserta warnanya.",
          "Ask the patient to stand. Ask about near- or far-sightedness. For the simulated colour test in the reference, ask the patient to name 3–5 objects in the room and their colours.",
        ),
      ],
      [
        L("Pembuatan surat", "Create the certificate"),
        L(
          "F1 → Issue Dokumen → New Document → Surat Kesehatan. Isi biodata sesuai loket dan hasil pemeriksaan. Periksa biodata, tanggal pembuatan, masa berlaku 7 hari. Beri tanda tangan dan simpan.",
          "F1 → Issue Dokumen → New Document → Surat Kesehatan. Fill in the details from the counter and the examination results. Check the details, issue date and 7-day validity. Sign and save.",
        ),
      ],
      [
        L("Verifikasi pasien", "Patient verification"),
        L(
          "Pasien membuka F1 → Dokumen → Copy Dokumen. Pastikan seluruh data sudah benar.",
          "The patient opens F1 → Dokumen → Copy Dokumen. Make sure all details are correct.",
        ),
      ],
      [
        L("Billing", "Billing"),
        L(
          "Setelah data valid, lanjutkan proses billing pasien.",
          "Once the details are valid, continue with patient billing.",
        ),
      ],
    ],
    extra: L(
      "Transkripsi alur operasional GTA RP dari gambar pengguna. Selalu komunikatif dan profesional; pastikan akurasi sebelum finalisasi. Tes warna pada referensi bukan pemeriksaan buta warna klinis terstandar.",
      "Transcribed from the supplied GTA RP operating procedure images. Always be communicative and professional, and check accuracy before finalising. The colour test in the reference is not a standardised clinical colour-blindness test.",
    ),
  },
  {
    id: "uniform",
    title: L("Katalog seragam duty", "Duty uniform catalogue"),
    subtitle: L(
      "Identitas profesional tim SMMC",
      "The SMMC team's professional identity",
    ),
    icon: "shirt",
    steps: [
      [
        L("Seragam resmi", "Official uniform"),
        L(
          "Katalog menunggu foto dan ketentuan resmi dari Diklat.",
          "The catalogue is awaiting official photos and rules from Diklat.",
        ),
      ],
      [
        L("Identitas petugas", "Staff identification"),
        L(
          "Pastikan identitas dan atribut mengikuti ketentuan rumah sakit.",
          "Make sure identification and attributes follow hospital rules.",
        ),
      ],
    ],
    extra: L(
      "Belum ada foto atau ketentuan seragam resmi yang diberikan.",
      "No official uniform photos or rules have been provided yet.",
    ),
  },
  {
    id: "news",
    title: L("Berita & informasi medis", "Medical news & information"),
    subtitle: L("Informasi terbaru dari Diklat", "The latest from Diklat"),
    icon: "news",
    steps: [
      [
        L("Ruang informasi Diklat", "Diklat information room"),
        L(
          "Pengumuman pelatihan, materi, dan kegiatan akan diterbitkan oleh tim Diklat.",
          "Training, material and activity announcements will be published by the Diklat team.",
        ),
      ],
    ],
    extra: L(
      "Belum ada berita resmi yang diterbitkan.",
      "No official news has been published yet.",
    ),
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
// Nilai yang disimpan server dalam bahasa Indonesia beserta padanan Inggrisnya.
export const values: Record<string, string> = {
  Menunggu: "Pending",
  Disetujui: "Approved",
  Ditolak: "Rejected",
  Dibatalkan: "Cancelled",
  Pembelajaran: "Learning session",
  "Ujian kenaikan jabatan": "Promotion exam",
  "Konsultasi materi": "Material consultation",
  "Tim FTO": "FTO Team",
  "Tim Diklat": "Diklat Team",
  Direksi: "Board of Directors",
  Pelatihan: "Training",
  "Pendaftaran calon baru": "New candidate registration",
  "Ujian bersama": "Group exam",
};
export const serverMessages: Record<string, string> = {
  "Agenda tidak ditemukan": "Event not found",
  "Appointment sudah diproses": "This appointment has already been processed",
  "Appointment telah diperbarui": "This appointment has already been updated",
  "Channel bukan bagian dari server SMMC":
    "The channel is not part of the SMMC server",
  "Data tidak valid": "Invalid data",
  "Discord login gagal": "Discord login failed",
  "Discord sementara tidak tersedia. Coba lagi.":
    "Discord is temporarily unavailable. Try again.",
  "Hanya Diklat yang dapat melakukan ini.": "Only Diklat can do this.",
  "Integrasi belum dikonfigurasi. Hubungi pengelola.":
    "The integration is not configured. Contact an administrator.",
  "Isi nama agar mentor dapat mengenalimu.":
    "Enter your name so the mentor can recognise you.",
  "Login Discord dibatalkan": "Discord login was cancelled",
  "Login Discord gagal. Coba lagi beberapa saat lagi.":
    "Discord login failed. Try again in a moment.",
  "Masuk sebagai Diklat untuk melanjutkan.": "Log in as Diklat to continue.",
  "MongoDB belum dikonfigurasi": "MongoDB is not configured",
  "OAuth kedaluwarsa": "The login session has expired",
  "OAuth state tidak valid": "The login session is invalid",
  "Origin tidak diizinkan": "Origin not allowed",
  "Pendaftaran sudah ditutup": "Registration is closed",
  "Pilih jam bulat pada tanggal mendatang, maksimal satu tahun.":
    "Choose a full hour on a future date, up to one year ahead.",
  "Pilih jam bulat pada tanggal mendatang.":
    "Choose a full hour on a future date.",
  "Slot mentor sudah dipesan. Pilih waktu lain.":
    "This mentor slot is already booked. Choose another time.",
  "Sudah terdaftar atau kapasitas penuh":
    "Already registered, or the event is full",
  "Tunggu sebelum mengirim kembali.": "Please wait before sending again.",
};
