export type Text = { id: string; en: string };
type Topic = Text & { guide?: string };
const L = (id: string, en: string): Text => ({ id, en });
// Alamat halaman portal selain halaman utama; sama dengan kunci menu di components/portal.
export const pageIds = [
  "announcement",
  "course",
  "appointment",
  "anatomy-3d",
  "calendar",
];
type Course = {
  id: string;
  title: Text;
  category: Text;
  desc: Text;
  // Hanya jenjang karier yang memiliki rancangan jumlah materi dan durasi.
  lessons?: number;
  duration?: Text;
  color: string;
  icon: string;
  topics: Topic[];
};
export const levels: Course[] = [
  {
    id: "trainee",
    title: L("Trainee", "Trainee"),
    category: L("Fondasi medis", "Medical foundations"),
    desc: L(
      "Langkah pertama menjadi tenaga medis yang profesional dan penuh empati.",
      "The first step toward becoming a professional, empathetic medic.",
    ),
    lessons: 8,
    duration: L("2 jam 40 menit", "2 h 40 min"),
    color: "mint",
    icon: "stethoscope",
    topics: [
      {
        ...L("Kartu Kesehatan", "Health Card"),
        guide: "card",
      },
      {
        ...L("Surat Kesehatan", "Health Certificate"),
        guide: "letter",
      },
      {
        ...L("Mekanisme Penanganan Pasien", "Patient Handling Mechanics"),
        guide: "patient",
      },
      L(
        "Basic Life Support, Vital Signs & GCS",
        "Basic Life Support, Vital Signs & GCS",
      ),
      L(
        "Langkah Trainee saat mendapat lemparan RP operasi",
        "Trainee steps when handed a surgery RP",
      ),
    ],
  },
  {
    id: "student",
    title: L("Koas", "Co-ass"),
    category: L("Keterampilan klinis", "Clinical skills"),
    desc: L(
      "Bangun keterampilan pemeriksaan dan pemahaman dasar pelayanan pasien.",
      "Build examination skills and a basic understanding of patient care.",
    ),
    lessons: 12,
    duration: L("4 jam 15 menit", "4 h 15 min"),
    color: "blue",
    icon: "heart",
    topics: [
      L("Anamnesis terstruktur", "Structured history taking"),
      L("Pengenalan pemeriksaan fisik", "Introduction to physical examination"),
      L("Dokumentasi pasien", "Patient documentation"),
      L("Diskusi kasus bersama FTO", "Case discussion with an FTO"),
    ],
  },
  {
    id: "gp",
    title: L("Dokter Umum", "General Practitioner (GP)"),
    category: L("Praktik & penalaran", "Practice & reasoning"),
    desc: L(
      "Kembangkan penalaran klinis melalui diskusi kasus dan pembelajaran terarah.",
      "Develop clinical reasoning through case discussions and guided learning.",
    ),
    lessons: 16,
    duration: L("6 jam 20 menit", "6 h 20 min"),
    color: "peach",
    icon: "clipboard",
    topics: [
      L("Pendekatan kasus", "Case approach"),
      L("Komunikasi antar tim", "Team communication"),
      L("Penyusunan laporan", "Report writing"),
      L("Evaluasi kompetensi", "Competency evaluation"),
    ],
  },
  {
    id: "specialist",
    title: L("Dokter Spesialis", "Specialist Physician"),
    category: L("Pembelajaran lanjutan", "Advanced learning"),
    desc: L(
      "Perdalam bidang pilihan dan bagikan pengetahuan bersama tim spesialis.",
      "Go deeper into your chosen field and share knowledge with the specialist team.",
    ),
    lessons: 10,
    duration: L("5 jam 30 menit", "5 h 30 min"),
    color: "lavender",
    icon: "brain",
    topics: [
      L("Pemilihan bidang spesialis", "Choosing a specialty"),
      L("Forum kasus", "Case forum"),
      L("Mentoring", "Mentoring"),
      L("Presentasi akhir", "Final presentation"),
    ],
  },
];
// Pengetahuan lintas jenjang; isi resminya diterbitkan Diklat sebagai materi.
export const topicCourses: Course[] = [
  {
    id: "general",
    title: L("Pembelajaran Umum", "General Learning"),
    category: L("Dasar bersama", "Shared basics"),
    desc: L(
      "Pengetahuan dasar yang perlu dipahami semua anggota rumah sakit.",
      "Basic knowledge every member of the hospital should understand.",
    ),
    color: "mint",
    icon: "book",
    topics: [
      L("Pengenalan lingkungan rumah sakit", "Introduction to the hospital"),
      L("Tata tertib saat duty", "Rules while on duty"),
      L("Etika pelayanan pasien", "Patient service ethics"),
    ],
  },
  {
    id: "sop",
    title: L("SOP", "SOP"),
    category: L("Prosedur kerja", "Working procedures"),
    desc: L(
      "Prosedur operasional standar untuk pelayanan yang konsisten.",
      "Standard operating procedures for consistent service.",
    ),
    color: "blue",
    icon: "clipboard",
    topics: [
      { ...L("Kartu Kesehatan", "Health Card"), guide: "card" },
      {
        ...L("Surat Kesehatan", "Health Certificate"),
        guide: "letter",
      },
      L("SOP pelayanan lainnya", "Other service SOPs"),
    ],
  },
  {
    id: "uniforms",
    title: L("Seragam", "Uniforms"),
    category: L("Identitas profesional", "Professional identity"),
    desc: L(
      "Ketentuan seragam dan atribut saat bertugas.",
      "Uniform and attribute rules while on duty.",
    ),
    color: "peach",
    icon: "shirt",
    topics: [
      {
        ...L("Katalog seragam duty", "Duty uniform catalogue"),
        guide: "uniform",
      },
      L("Ketentuan seragam tiap jabatan", "Uniform rules for each position"),
    ],
  },
  {
    id: "pricing",
    title: L("Regulasi Harga", "Pricing Regulations"),
    category: L("Tarif & billing", "Rates & billing"),
    desc: L(
      "Ketentuan tarif layanan dan proses billing pasien.",
      "Rules for service rates and patient billing.",
    ),
    color: "lavender",
    icon: "price",
    topics: [
      L("Daftar tarif layanan", "Service rate list"),
      L("Ketentuan billing pasien", "Patient billing rules"),
    ],
  },
  {
    id: "organization",
    title: L("Struktur Organisasi", "Organizational Structure"),
    category: L("Tim & jabatan", "Team & positions"),
    desc: L(
      "Susunan jabatan, tanggung jawab, dan jalur koordinasi.",
      "Positions, responsibilities and lines of coordination.",
    ),
    color: "mint",
    icon: "organization",
    topics: [
      L("Bagan struktur organisasi", "Organization chart"),
      L(
        "Tugas dan tanggung jawab jabatan",
        "Duties and responsibilities of each position",
      ),
      L("Alur koordinasi", "Lines of coordination"),
    ],
  },
];
export const courses = [...levels, ...topicCourses];
// Judul, penjelasan, dan alamat gambar langkah, misalnya "/assets/guides/kartu-01.png".
type Step = [Text, Text, string?];
export type Guide = {
  id: string;
  title: Text;
  subtitle: Text;
  icon: string;
  steps: Step[];
  // Bila diisi, panduan memiliki dua tab: `steps` dengan nama `stepsLabel`, lalu alternatifnya.
  stepsLabel?: Text;
  alternative?: { label: Text; steps: Step[] };
  // Langkah yang belum memiliki gambar menampilkan tempat gambar.
  illustrated?: boolean;
  extra?: Text;
};
export const guides: Guide[] = [
  {
    id: "card",
    title: L("Kartu Kesehatan", "Health Card"),
    subtitle: L(
      "Identitas, verifikasi, dan billing",
      "Identity, verification and billing",
    ),
    icon: "card",
    illustrated: true,
    stepsLabel: L("Buat baru", "Create new"),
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
    alternative: {
      label: L("Update kartu", "Update card"),
      steps: [
        [
          L("Minta kartu lama", "Ask for the old card"),
          L(
            "Minta pasien untuk menunjukkan kartu yang sudah Expired.",
            "Ask the patient to show the card that has Expired.",
          ),
        ],
        [
          L("Buka Manage Kartu", "Open Manage Kartu"),
          L(
            "Pilih menu “Manage Kartu”.",
            "Choose the “Manage Kartu” (Manage Cards) menu.",
          ),
        ],
        [
          L("Cari pasien", "Find the patient"),
          L("Cari nama pasien.", "Search for the patient's name."),
        ],
        [
          L("Atur masa berlaku", "Set the validity period"),
          L(
            "Sesuaikan tanggal masa berlaku selama 14 hari.",
            "Set the validity to 14 days.",
          ),
        ],
        [
          L("Perbarui foto", "Update the photo"),
          L(
            "Perbarui foto pasien jika diperlukan.",
            "Update the patient's photo if needed.",
          ),
        ],
        [
          L("Simpan kartu", "Save the card"),
          L("Klik “Buat”.", "Click “Buat” (Create)."),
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
    },
  },
  {
    id: "patient",
    title: L("Mekanisme Penanganan Pasien", "Patient Handling Mechanics"),
    subtitle: L("Revive dan treatment", "Revive and treatment"),
    icon: "heart",
    illustrated: true,
    stepsLabel: L("Revive", "Revive"),
    steps: [
      [
        L("Buka radial menu", "Open the radial menu"),
        L("Tahan tombol F1 pada keyboard.", "Hold the F1 key on the keyboard."),
      ],
      [L("Pilih Jobs", "Choose Jobs"), L("Tekan “Jobs”.", "Press “Jobs”.")],
      [
        L("Pilih Revive", "Choose Revive"),
        L("Tekan “Revive”.", "Press “Revive”."),
      ],
    ],
    alternative: {
      label: L("Treatment", "Treatment"),
      steps: [
        [
          L("Buka radial menu", "Open the radial menu"),
          L(
            "Tahan tombol F1 pada keyboard.",
            "Hold the F1 key on the keyboard.",
          ),
        ],
        [L("Pilih Jobs", "Choose Jobs"), L("Tekan “Jobs”.", "Press “Jobs”.")],
        [L("Pilih Heal", "Choose Heal"), L("Tekan “Heal”.", "Press “Heal”.")],
      ],
    },
  },
  {
    id: "letter",
    title: L("Surat Kesehatan", "Health Certificate"),
    subtitle: L(
      "Panduan pemeriksaan hingga dokumen",
      "From examination to document",
    ),
    icon: "clipboard",
    illustrated: true,
    steps: [
      [
        L("Registrasi pasien", "Patient registration"),
        L(
          "Website Utama → Loket Pelayanan → Pembuatan Surat Kesehatan. Lampirkan kartu kesehatan dan verifikasi data pasien.",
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
          "Pengumuman pelatihan, materi, dan kegiatan diterbitkan oleh tim Diklat.",
          "Training, material and activity announcements are published by the Diklat team.",
        ),
      ],
    ],
    extra: L(
      "Buka menu Pengumuman di sidebar untuk membaca informasi terbaru.",
      "Open Announcements in the sidebar to read the latest information.",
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
export type MaterialStep = { title: string; text: string; image?: string };
// Satu bagian berisi langkah berurutan; beberapa bagian tampil sebagai tab.
export type Section = { label: string; steps: MaterialStep[] };
// Course buatan pengelola atau perubahan course bawaan yang tersimpan di server.
export type SavedCourse = {
  id: string;
  title: string;
  category: string;
  desc: string;
  group: "levels" | "topics";
  color: string;
  icon: string;
  lessons?: number;
  duration?: string;
  hidden?: boolean;
};
export type MaterialFile = { name: string; url: string; size: number };
export type Material = {
  id: string;
  courseId: string;
  title: string;
  content: string;
  link?: string;
  sections?: Section[];
  files?: MaterialFile[];
  // Terjemahan Inggris modul bawaan; hilang setelah pengelola mengubah isinya.
  en?: { title: string; content: string; sections: Section[] };
  // Modul bawaan yang dihapus pengelola.
  hidden?: boolean;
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
  "Appointment gagal diperbarui": "Could not update the appointment",
  "Appointment sudah diproses": "This appointment has already been processed",
  "Appointment telah diperbarui": "This appointment has already been updated",
  "Channel bukan bagian dari server SMMC":
    "The channel is not part of the SMMC server",
  "Data tidak valid": "Invalid data",
  "Course tidak ditemukan.": "Course not found.",
  "Data tidak ditemukan": "This item no longer exists",
  "Discord login gagal": "Discord login failed",
  "Discord sementara tidak tersedia. Coba lagi.":
    "Discord is temporarily unavailable. Try again.",
  "File gambar tidak dapat dibaca.": "The image file could not be read.",
  "File harus berupa gambar PNG, JPG, WebP, atau GIF.":
    "The file must be a PNG, JPG, WebP or GIF image.",
  "Hanya Diklat yang dapat melakukan ini.": "Only Diklat can do this.",
  "Integrasi belum dikonfigurasi. Hubungi pengelola.":
    "The integration is not configured. Contact an administrator.",
  "Isi nama agar mentor dapat mengenalimu.":
    "Enter your name so the mentor can recognise you.",
  "Kapasitas tidak boleh kurang dari jumlah peserta terdaftar.":
    "Capacity cannot be lower than the number of registered participants.",
  "Login hanya untuk role Direksi atau Staff Management di server SMMC.":
    "Login is only for the Direksi or Staff Management role on the SMMC server.",
  "Login Discord dibatalkan": "Discord login was cancelled",
  "Login Discord gagal. Coba lagi beberapa saat lagi.":
    "Discord login failed. Try again in a moment.",
  "Maksimal 10 file per materi.": "Up to 10 files per material.",
  "Masuk sebagai Diklat untuk melanjutkan.": "Log in as Diklat to continue.",
  "MongoDB belum dikonfigurasi": "MongoDB is not configured",
  "OAuth kedaluwarsa": "The login session has expired",
  "OAuth state tidak valid": "The login session is invalid",
  "Origin tidak diizinkan": "Origin not allowed",
  "Pendaftaran sudah ditutup": "Registration is closed",
  "Permintaan gagal diproses.": "The request could not be processed.",
  "Pilih jam bulat pada tanggal mendatang, maksimal satu tahun.":
    "Choose a full hour on a future date, up to one year ahead.",
  "Pilih jam bulat pada tanggal mendatang.":
    "Choose a full hour on a future date.",
  "Kamu tidak dapat mengubah appointment ini.":
    "You cannot change this appointment.",
  "Jenis file tidak didukung.": "This file type is not supported.",
  "Kamu masih punya 3 pengajuan yang menunggu keputusan.":
    "You still have 3 requests awaiting a decision.",
  "Pengajuan tamu sedang penuh. Coba lagi nanti.":
    "Guest requests are full for now. Please try again later.",
  "Slot mentor sudah dipesan. Pilih waktu lain.":
    "This mentor slot is already booked. Choose another time.",
  "Sudah terdaftar atau kapasitas penuh":
    "Already registered, or the event is full",
  "Ukuran file melebihi batas 4 MB.": "The file exceeds the 4 MB limit.",
  "Unggah file tidak tersedia pada mode demo.":
    "File upload is not available in demo mode.",
  "Ukuran gambar terlalu besar.": "The image is too large.",
  "Tunggu sebelum mengirim kembali.": "Please wait before sending again.",
};
