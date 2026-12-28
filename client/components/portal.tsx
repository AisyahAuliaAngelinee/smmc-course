"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Clock,
  GraduationCap,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  ClipboardCheck,
  IdCard,
  Shirt,
  Newspaper,
  Brain,
  Plus,
  Check,
  ExternalLink,
  PenTool,
  MessageCircle,
} from "lucide-react";
import { Dialog } from "./ui/dialog";
import { Button } from "./ui/button";
import Calendar from "./calendar";
import {
  courses,
  guides,
  demoAppointments,
  type Appointment,
  type Material,
} from "@/lib/content";
const Whiteboard = dynamic(() => import("./whiteboard"), {
  ssr: false,
  loading: () => <p>Menyiapkan kanvas…</p>,
});
const nav = [
  ["dashboard", "Overview", LayoutDashboard],
  ["course", "Course", BookOpen],
  ["appointment", "Appointment", CalendarDays],
  ["anatomy", "3D Anatomy", Activity],
  ["calendar", "Calendar", CalendarDays],
] as const;
const icons = {
  stethoscope: Stethoscope,
  heart: HeartPulse,
  clipboard: ClipboardCheck,
  brain: Brain,
  card: IdCard,
  shirt: Shirt,
  news: Newspaper,
};
const demo = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
export default function Portal() {
  const [page, setPage] = useState("dashboard"),
    [search, setSearch] = useState(""),
    [role, setRole] = useState("student"),
    [menu, setMenu] = useState(false),
    [modal, setModal] = useState<string | null>(null),
    [selected, setSelected] = useState(""),
    [toast, setToast] = useState(""),
    [appointments, setAppointments] = useState<Appointment[]>(
      demo ? demoAppointments : [],
    ),
    [materials, setMaterials] = useState<Material[]>([]),
    [materialId, setMaterialId] = useState(""),
    [done, setDone] = useState<string[]>([]),
    [user, setUser] = useState<any>(null),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    try {
      setDone(JSON.parse(localStorage.getItem("smmc-progress") || "[]"));
    } catch {}
    const params = new URLSearchParams(location.search);
    const loginError = params.get("login_error");
    if (loginError) {
      setToast(loginError);
      params.delete("login_error");
      const query = params.toString();
      history.replaceState(
        null,
        "",
        location.pathname + (query ? "?" + query : "") + location.hash,
      );
    }
    if (demo) {
      try {
        const a = localStorage.getItem("smmc-appointments");
        if (a) setAppointments(JSON.parse(a));
        setMaterials(
          JSON.parse(localStorage.getItem("smmc-materials") || "[]"),
        );
      } catch {}
    } else {
      fetch("/api/me")
        .then((r) => (r.ok ? r.json() : null))
        .then((u) => {
          setUser(u);
          if (u) setRole(u.role);
        })
        .catch(() => {});
      fetch("/api/appointments")
        .then((r) => r.json())
        .then((a) => Array.isArray(a) && setAppointments(a))
        .catch(() => {});
      fetch("/api/materials")
        .then((r) => r.json())
        .then((m) => Array.isArray(m) && setMaterials(m))
        .catch(() => {});
    }
  }, []);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 4500);
      return () => clearTimeout(t);
    }
  }, [toast]);
  function go(p: string) {
    setPage(p);
    setSearch("");
    setMenu(false);
  }
  function persist(a: Appointment[]) {
    setAppointments(a);
    if (demo) localStorage.setItem("smmc-appointments", JSON.stringify(a));
  }
  async function submitAppointment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const a = {
      ...data,
      id: crypto.randomUUID(),
      status: "Menunggu",
    } as Appointment;
    try {
      if (
        new Date(a.date + "T" + a.time + ":00+07:00").getTime() <= Date.now() ||
        !/^\d{2}:00$/.test(a.time)
      )
        throw Error("Pilih jam bulat pada tanggal mendatang.");
      if (
        appointments.some(
          (x) =>
            x.mentor === a.mentor &&
            x.date === a.date &&
            x.time === a.time &&
            !["Ditolak", "Dibatalkan"].includes(x.status),
        )
      )
        throw Error("Slot mentor sudah dipesan.");
      if (demo) {
        persist([...appointments, a]);
        setToast("Appointment demo tersimpan di perangkat ini.");
      } else {
        const r = await fetch("/api/appointments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!r.ok)
          throw new Error((await r.json()).message || "Gagal menyimpan");
        persist([...appointments, await r.json()]);
        setToast("Pengajuan appointment terkirim.");
      }
      setModal(null);
    } catch (e) {
      setToast((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function submitMaterial(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const { link, ...fields } = Object.fromEntries(
      new FormData(e.currentTarget),
    );
    const data = link ? { ...fields, link } : fields;
    try {
      let item = { ...data, id: crypto.randomUUID() } as Material;
      if (!demo) {
        const r = await fetch("/api/materials", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!r.ok)
          throw Error((await r.json()).message || "Materi gagal disimpan");
        item = await r.json();
      }
      const updated = [...materials, item];
      setMaterials(updated);
      if (demo) localStorage.setItem("smmc-materials", JSON.stringify(updated));
      setSelected(item.courseId);
      setModal("course");
      setToast("Materi berhasil diterbitkan.");
    } catch (e) {
      setToast((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function changeStatus(id: string, status: string) {
    try {
      if (!demo) {
        const r = await fetch("/api/appointments/" + id, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
        if (!r.ok) throw Error("Tidak dapat memperbarui appointment");
      }
      persist(appointments.map((a) => (a.id === id ? { ...a, status } : a)));
      setToast("Status appointment diperbarui");
    } catch (e) {
      setToast((e as Error).message);
    }
  }
  async function contact(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (demo) {
      setToast("Mode demo: tidak ada pesan yang dikirim ke Discord.");
      return;
    }
    setBusy(true);
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
      });
      if (!r.ok)
        throw Error((await r.json()).message || "Pesan belum terkirim");
      setToast("Permohonan terkirim ke chat-ooc.");
      setModal(null);
    } catch (e) {
      setToast((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const activeCourse = courses.find((c) => c.id === selected),
    guide = guides.find((g) => g.id === selected),
    activeMaterial = materials.find((m) => m.id === materialId),
    courseMaterials = materials.filter((m) => m.courseId === selected);
  const filtered = courses.filter((c) =>
    (c.title + " " + c.desc).toLowerCase().includes(search.toLowerCase()),
  );
  const staff = role === "staff";
  return (
    <div className="app-shell">
      <aside className={menu ? "sidebar mobile-open" : "sidebar"}>
        <a className="brand" href="/" aria-label="SMMC Course">
          <span className="brand-mark">
            <Activity size={25} />
          </span>
          <span>
            SMMC<span className="brand-sub">COURSE</span>
          </span>
        </a>
        <div className="workspace-label">LEARNING SPACE</div>
        <nav>
          {nav.map(([key, label, Icon]) => (
            <button
              key={key}
              className={page === key ? "nav-item active" : "nav-item"}
              onClick={() => go(key)}
            >
              <Icon size={19} />
              {label}
              {key === "course" && <span className="nav-count">4</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-help">
          <span className="help-icon">
            <MessageCircle size={22} />
          </span>
          <h4>Belajar bersama, tumbuh bersama.</h4>
          <p>Tim Diklat siap menemani perjalanan belajarmu.</p>
          <button onClick={() => setModal("contact")}>
            Hubungi Direksi <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="sidebar-bottom">
          <span className="avatar">{role === "staff" ? "DK" : "SM"}</span>
          <div>
            <strong>{demo ? "Preview SMMC" : user?.name || "Tamu"}</strong>
            <small>
              {demo
                ? "Demo workspace"
                : role === "staff"
                  ? "FTO / Diklat"
                  : "Learning space"}
            </small>
          </div>
          {user && (
            <button
              aria-label="Keluar"
              className="icon-button"
              onClick={async () => {
                await fetch("/api/logout", { method: "POST" });
                location.reload();
              }}
            >
              <LogOut size={17} />
            </button>
          )}
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button menu-toggle"
              onClick={() => setMenu(!menu)}
              aria-label="Buka menu"
            >
              <Menu />
            </button>
            <span>Workspace</span>
            <ChevronRight size={14} />
            <strong>
              {nav.find((n) => n[0] === page)?.[1] || "Learning studio"}
            </strong>
          </div>
          <div className="header-actions">
            {demo && (
              <button
                className={
                  staff ? "button button-sm secondary" : "button button-sm"
                }
                onClick={() => {
                  setRole(staff ? "student" : "staff");
                  setModal(null);
                }}
              >
                {staff ? <LogOut size={15} /> : <GraduationCap size={15} />}
                {staff ? "Keluar Diklat" : "Untuk Diklat"}
              </button>
            )}
            {!demo && !user && (
              <a className="button button-sm" href="/api/auth/discord">
                <GraduationCap size={15} /> Untuk Diklat
              </a>
            )}
            <span className="header-divider" />
            <span className="avatar small">SM</span>
          </div>
        </header>
        <main>
          {demo && (
            <div className="demo-note">
              <span className="status-dot" /> Preview lokal · Data simulasi{" "}
              <span>Learn. Practice. Care.</span>
            </div>
          )}
          <AnimatePresence mode="wait">
            <motion.div
              key={page}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {page === "dashboard" && (
                <>
                  <section className="welcome">
                    <div>
                      <div className="eyebrow">SATU MIMPI MEDICAL CENTER</div>
                      <h1>
                        Selamat datang,{" "}
                        {role === "staff" ? "Tim Diklat" : "calon tenaga medis"}{" "}
                        <span className="wave">✦</span>
                      </h1>
                      <p>
                        Setiap langkah belajar membawa kita lebih dekat pada
                        pelayanan yang lebih baik.
                      </p>
                    </div>
                    <button
                      className="button secondary"
                      onClick={() => go("calendar")}
                    >
                      <CalendarDays size={17} /> Lihat jadwal
                    </button>
                  </section>
                  <section className="hero">
                    <div className="hero-copy">
                      <span className="hero-tag">
                        <Sparkles size={14} /> YOUR LEARNING JOURNEY
                      </span>
                      <h2>
                        Ilmu yang bertumbuh.
                        <br />
                        Kepedulian yang berdampak.
                      </h2>
                      <p>
                        Mulai perjalanan medismu dengan materi terarah,
                        <br className="desktop" /> mentor berpengalaman, dan
                        praktik yang bermakna.
                      </p>
                      <Button className="light" onClick={() => go("course")}>
                        Jelajahi course <ArrowRight size={17} />
                      </Button>
                      <div className="hero-foot">
                        <span className="avatar-stack">
                          <i>F</i>
                          <i>D</i>
                          <i>M</i>
                        </span>
                        <span>Dibimbing oleh tim FTO & Diklat SMMC</span>
                      </div>
                    </div>
                    <div className="hero-art" aria-hidden="true">
                      <div className="orbit orbit-one" />
                      <div className="orbit orbit-two" />
                      <div className="floating-pill pill-one">
                        <ShieldCheck size={19} /> Learn with purpose
                      </div>
                      <div className="medical-card">
                        <div className="art-head">
                          <span className="tiny-cross">+</span> SMMC MEDICAL
                        </div>
                        <div className="art-heart">
                          <HeartPulse size={100} strokeWidth={1.2} />
                        </div>
                        <div className="art-lines">
                          <i />
                          <i />
                          <i />
                        </div>
                        <span className="art-badge">
                          <Check size={15} /> Ready to make a difference
                        </span>
                      </div>
                      <div className="floating-pill pill-two">
                        <GraduationCap size={23} />
                        <div>
                          <b>One step closer</b>
                          <small>to your next chapter</small>
                        </div>
                      </div>
                      <span className="art-star">✦</span>
                    </div>
                  </section>
                  <section className="stats">
                    <div>
                      <span className="stat-icon mint">
                        <BookOpen />
                      </span>
                      <div>
                        <b>
                          4 <small>jenjang pembelajaran</small>
                        </b>
                        <p>Perjalanan dari dasar hingga spesialis</p>
                      </div>
                    </div>
                    <div>
                      <span className="stat-icon blue">
                        <ClipboardCheck />
                      </span>
                      <div>
                        <b>
                          {done.length} <small>materi selesai</small>
                        </b>
                        <p>Terus lanjutkan langkah kecilmu</p>
                      </div>
                    </div>
                    <div>
                      <span className="stat-icon peach">
                        <CalendarDays />
                      </span>
                      <div>
                        <b>
                          {
                            appointments.filter((a) => a.status !== "Ditolak")
                              .length
                          }{" "}
                          <small>agenda belajar</small>
                        </b>
                        <p>Siapkan diri untuk sesi berikutnya</p>
                      </div>
                    </div>
                  </section>
                  <div className="section-heading">
                    <div>
                      <h2>Temukan jalur belajarmu</h2>
                      <p>
                        Kurikulum bertahap untuk setiap perjalanan karier medis.
                      </p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => go("course")}
                    >
                      Semua course <ArrowRight size={16} />
                    </button>
                  </div>
                  <div className="course-grid">
                    {courses.map((c) => {
                      const Icon = icons[c.icon as keyof typeof icons];
                      return (
                        <button
                          className="course-card"
                          key={c.id}
                          onClick={() => {
                            setSelected(c.id);
                            setModal("course");
                          }}
                        >
                          <div className={"course-art " + c.color}>
                            <span className="level-label">{c.category}</span>
                            <div className="art-circle">
                              <Icon size={66} strokeWidth={1.3} />
                            </div>
                            <span className="decoration-plus">+</span>
                            <span className="art-index">
                              0{courses.indexOf(c) + 1}
                            </span>
                          </div>
                          <div className="course-body">
                            <span className="course-category">
                              LEARNING PATH
                            </span>
                            <h3>
                              {c.title}
                              <ArrowUpRight size={19} />
                            </h3>
                            <p>{c.desc}</p>
                            <div className="course-meta">
                              <span>
                                <BookOpen size={13} />
                                {c.lessons} materi*
                              </span>
                              <span>
                                <Clock size={13} />
                                {c.duration}*
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="bottom-grid">
                    <section>
                      <div className="section-heading">
                        <div>
                          <h2>Panduan sehari-hari</h2>
                          <p>
                            Hal penting untuk memulai duty dengan percaya diri.
                          </p>
                        </div>
                      </div>
                      <div className="guide-grid">
                        {guides.map((g) => {
                          const Icon = icons[g.icon as keyof typeof icons];
                          return (
                            <button
                              key={g.id}
                              className="guide-card"
                              onClick={() => {
                                setSelected(g.id);
                                setModal("guide");
                              }}
                            >
                              <span className="guide-icon">
                                <Icon size={22} />
                              </span>
                              <div>
                                <h4>{g.title}</h4>
                                <p>{g.subtitle}</p>
                              </div>
                              <ChevronRight size={17} />
                            </button>
                          );
                        })}
                      </div>
                    </section>
                    <section className="upcoming">
                      <div className="section-heading">
                        <h2>Agenda terdekat</h2>
                        <button
                          className="text-button"
                          onClick={() => go("calendar")}
                        >
                          <ArrowUpRight size={18} />
                        </button>
                      </div>
                      {appointments.slice(0, 2).map((a) => (
                        <div className="agenda-row" key={a.id}>
                          <div className="date-tile">
                            <b>{a.date.slice(-2)}</b>
                            <span>
                              {new Date(
                                a.date + "T00:00:00",
                              ).toLocaleDateString("id-ID", { month: "short" })}
                            </span>
                          </div>
                          <div>
                            <h4>{a.title}</h4>
                            <p>
                              <Clock size={12} />
                              {a.time} WIB · {a.mentor}
                            </p>
                          </div>
                        </div>
                      ))}
                      {!appointments.length && (
                        <p>Belum ada agenda. Buat appointment pertamamu.</p>
                      )}
                      <button
                        className="text-button"
                        onClick={() => {
                          go("appointment");
                          setModal("appointment");
                        }}
                      >
                        Buat appointment <Plus size={15} />
                      </button>
                    </section>
                  </div>
                  <p className="footnote">
                    *Rancangan kurikulum dan estimasi durasi. Materi di luar
                    panduan referensi menunggu publikasi Diklat.
                  </p>
                </>
              )}
              {page === "course" && (
                <>
                  <PageHeading
                    title="Course"
                    description="Satu perjalanan, banyak kesempatan untuk bertumbuh."
                  />
                  <div className="toolbar">
                    <div className="search">
                      <Search size={18} />
                      <input
                        aria-label="Cari course"
                        placeholder="Cari jenjang atau materi…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                    {staff ? (
                      <Button
                        onClick={() => {
                          setSelected("");
                          setModal("add-material");
                        }}
                      >
                        <Plus size={17} /> Tambah materi
                      </Button>
                    ) : (
                      <span>{filtered.length} learning paths</span>
                    )}
                  </div>
                  <div className="course-grid large">
                    {filtered.map((c) => {
                      const Icon = icons[c.icon as keyof typeof icons];
                      return (
                        <button
                          className="course-card"
                          key={c.id}
                          onClick={() => {
                            setSelected(c.id);
                            setModal("course");
                          }}
                        >
                          <div className={"course-art " + c.color}>
                            <span className="level-label">{c.category}</span>
                            <div className="art-circle">
                              <Icon size={76} strokeWidth={1.3} />
                            </div>
                          </div>
                          <div className="course-body">
                            <h3>
                              {c.title}
                              <ArrowUpRight size={19} />
                            </h3>
                            <p>{c.desc}</p>
                            <div className="course-meta">
                              {c.lessons} materi direncanakan · {c.duration}{" "}
                              estimasi
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {!filtered.length && (
                    <div className="empty">
                      Tidak ada course yang cocok dengan pencarian.
                    </div>
                  )}
                </>
              )}
              {page === "appointment" && (
                <>
                  <PageHeading
                    title={
                      role === "staff" ? "Kelola appointment" : "Appointment"
                    }
                    description="Jadwalkan pembelajaran atau evaluasi kenaikan jabatan bersama mentor."
                  />
                  <Button onClick={() => setModal("appointment")}>
                    <Plus size={17} /> Buat appointment
                  </Button>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Agenda</th>
                          <th>Jenis</th>
                          <th>Jadwal</th>
                          <th>Mentor</th>
                          <th>Status</th>
                          <th>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {appointments.map((a) => (
                          <tr key={a.id}>
                            <td>
                              <strong>{a.title}</strong>
                              {staff && a.name && <small>{a.name}</small>}
                            </td>
                            <td>{a.type}</td>
                            <td>
                              {a.date}
                              <small>{a.time} WIB</small>
                            </td>
                            <td>{a.mentor}</td>
                            <td>
                              <span
                                className={
                                  "badge " +
                                  (a.status === "Disetujui" ? "approved" : "")
                                }
                              >
                                {a.status}
                              </span>
                            </td>
                            <td>
                              {role === "staff" && a.status === "Menunggu" ? (
                                <div className="inline-actions">
                                  <button
                                    onClick={() =>
                                      changeStatus(a.id, "Disetujui")
                                    }
                                  >
                                    Setujui
                                  </button>
                                  <button
                                    onClick={() =>
                                      changeStatus(a.id, "Ditolak")
                                    }
                                  >
                                    Tolak
                                  </button>
                                </div>
                              ) : a.status === "Menunggu" ? (
                                <button
                                  className="text-button"
                                  onClick={() =>
                                    changeStatus(a.id, "Dibatalkan")
                                  }
                                >
                                  Batalkan
                                </button>
                              ) : (
                                <span>—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {!appointments.length && (
                      <div className="empty">Belum ada appointment.</div>
                    )}
                  </div>
                </>
              )}
              {page === "calendar" && (
                <>
                  <PageHeading
                    title="Calendar"
                    description="Rencanakan waktu untuk belajar, berlatih, dan berkembang."
                  />
                  <Calendar
                    appointments={appointments}
                    staff={role === "staff"}
                    demo={demo}
                  />
                </>
              )}
              {page === "anatomy" && (
                <>
                  <PageHeading
                    title="3D Anatomy & Learning Studio"
                    description="Eksplorasi struktur tubuh dan buat catatan visual bersama materi belajarmu."
                  />
                  <div className="toolbar">
                    <button
                      className="button"
                      onClick={() => setModal("board")}
                    >
                      <PenTool size={17} /> Buka kanvas anotasi
                    </button>
                    <a
                      className="text-button"
                      href="https://github.com/wangzh12023/human-atlas-3d"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Human Atlas 3D <ExternalLink size={15} />
                    </a>
                  </div>
                  {process.env.NEXT_PUBLIC_ANATOMY_URL ? (
                    <iframe
                      className="anatomy-frame"
                      src={process.env.NEXT_PUBLIC_ANATOMY_URL}
                      title="Human Atlas 3D"
                      allowFullScreen
                    />
                  ) : (
                    <div className="anatomy-empty">
                      <Activity size={72} strokeWidth={1} />
                      <h2>Human Atlas 3D</h2>
                      <p>
                        Viewer siap dihubungkan setelah aset Human Atlas
                        tersedia.
                      </p>
                      <p>
                        2.298 struktur · Model pria & wanita · Lapisan anatomi
                      </p>
                      <span className="badge">
                        Unduhan aset belum tersedia pada lingkungan ini
                      </span>
                    </div>
                  )}
                  <p className="footnote">
                    Human Atlas 3D · wangzh12023 · Kode MIT; data BodyParts3D /
                    DBCLS dan Human Reference Atlas berlisensi CC BY 4.0. Untuk
                    pembelajaran.
                  </p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
          <footer>
            © 2026 SMMC Course{" "}
            <span>
              Made for better care. <span className="footer-dot">•</span> Satu
              Mimpi Medical Center
            </span>
          </footer>
        </main>
      </div>
      <Dialog
        title={
          modal === "course"
            ? activeCourse?.title || "Course"
            : modal === "guide"
              ? guide?.title || "Panduan"
              : modal === "appointment"
                ? "Buat appointment"
                : modal === "contact"
                  ? "Hubungi Direksi"
                  : modal === "material"
                    ? activeMaterial?.title || "Materi"
                    : modal === "add-material"
                      ? "Tambah materi"
                      : "Kanvas anotasi"
        }
        open={!!modal}
        onOpenChange={(o) => !o && setModal(null)}
      >
        {modal === "course" && activeCourse && (
          <>
            <p className="modal-intro">{activeCourse.desc}</p>
            <span className="badge">
              Kurikulum awal · Menunggu publikasi Diklat
            </span>
            <div className="lesson-list">
              {activeCourse.topics.map((t, i) => (
                <button
                  key={t}
                  onClick={() => {
                    if (t.includes("kartu") || t.includes("surat")) {
                      setSelected(t.includes("kartu") ? "card" : "letter");
                      setModal("guide");
                    } else
                      setToast(
                        "Materi ini masih dalam tahap penyusunan Diklat.",
                      );
                  }}
                >
                  <span className="lesson-number">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    {t}
                    <small>
                      {t.includes("kartu") || t.includes("surat")
                        ? "Panduan tersedia"
                        : "Segera tersedia"}
                    </small>
                  </span>
                  <ChevronRight size={18} />
                </button>
              ))}
              {courseMaterials.map((m, i) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setMaterialId(m.id);
                    setModal("material");
                  }}
                >
                  <span className="lesson-number">
                    {String(activeCourse.topics.length + i + 1).padStart(
                      2,
                      "0",
                    )}
                  </span>
                  <span>
                    {m.title}
                    <small>Materi Diklat tersedia</small>
                  </span>
                  <ChevronRight size={18} />
                </button>
              ))}
            </div>
            {staff && (
              <button
                className="button material-add"
                onClick={() => setModal("add-material")}
              >
                <Plus size={16} /> Tambah materi
              </button>
            )}
            <button
              className="button secondary"
              onClick={() => {
                setModal("appointment");
              }}
            >
              Jadwalkan sesi dengan FTO <CalendarDays size={16} />
            </button>
          </>
        )}
        {modal === "material" && activeMaterial && (
          <>
            <p className="material-content">{activeMaterial.content}</p>
            {activeMaterial.link && (
              <a
                className="button"
                href={activeMaterial.link}
                target="_blank"
                rel="noreferrer"
              >
                Buka lampiran <ExternalLink size={16} />
              </a>
            )}
            <button
              className="button secondary"
              onClick={() => setModal("course")}
            >
              Kembali ke course
            </button>
          </>
        )}
        {modal === "add-material" && staff && (
          <form onSubmit={submitMaterial}>
            <p className="modal-intro">
              Materi yang diterbitkan dapat langsung dibaca oleh semua
              pengunjung.
            </p>
            <label>
              Course
              <select name="courseId" defaultValue={selected || courses[0].id}>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Judul materi
              <input name="title" required minLength={3} maxLength={120} />
            </label>
            <label>
              Isi materi
              <textarea
                name="content"
                required
                minLength={10}
                maxLength={20000}
                rows={8}
              />
            </label>
            <label>
              Tautan lampiran (opsional)
              <input
                name="link"
                type="url"
                pattern="https?://.+"
                maxLength={500}
                placeholder="https://"
              />
            </label>
            <button className="button" disabled={busy}>
              {busy ? "Menyimpan…" : "Terbitkan materi"}
              <ArrowRight size={16} />
            </button>
          </form>
        )}
        {modal === "guide" && guide && (
          <>
            <p className="modal-intro">
              Panduan operasional SMMC · Simulasi GTA RP
            </p>
            <div className="steps">
              {guide.steps.map(([t, d], i) => (
                <div className="step" key={t}>
                  <span>{i + 1}</span>
                  <div>
                    <h4>{t}</h4>
                    <p>{d}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="info-box">{guide.extra}</div>
            <button
              className="button"
              onClick={() => {
                const updated = done.includes(guide.id)
                  ? done
                  : [...done, guide.id];
                setDone(updated);
                localStorage.setItem("smmc-progress", JSON.stringify(updated));
                setToast("Panduan ditandai selesai di perangkat ini.");
              }}
            >
              <Check size={17} />
              {done.includes(guide.id)
                ? "Sudah dipelajari"
                : "Tandai sudah dipelajari"}
            </button>
          </>
        )}
        {modal === "appointment" && (
          <form onSubmit={submitAppointment}>
            <p className="modal-intro">
              Pilih waktu yang kamu inginkan. Tim Diklat akan mengonfirmasi
              jadwalmu.
            </p>
            {!demo && !user && (
              <label>
                Nama kamu
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={80}
                  placeholder="Nama karakter di server"
                />
              </label>
            )}
            <label>
              Judul agenda
              <input
                name="title"
                required
                minLength={3}
                maxLength={120}
                placeholder="Contoh: Evaluasi kenaikan Medical Student"
              />
            </label>
            <div className="form-grid">
              <label>
                Jenis appointment
                <select name="type">
                  <option>Pembelajaran</option>
                  <option>Ujian kenaikan jabatan</option>
                  <option>Konsultasi materi</option>
                </select>
              </label>
              <label>
                Mentor
                <select name="mentor">
                  <option>Tim FTO</option>
                  <option>Tim Diklat</option>
                  <option>Direksi</option>
                </select>
              </label>
              <label>
                Tanggal
                <input
                  name="date"
                  type="date"
                  required
                  min={new Date().toLocaleDateString("en-CA", {
                    timeZone: "Asia/Jakarta",
                  })}
                />
              </label>
              <label>
                Waktu (WIB)
                <input name="time" type="time" step="3600" required />
              </label>
            </div>
            <button className="button" disabled={busy}>
              {busy ? "Menyimpan…" : "Ajukan appointment"}
              <ArrowRight size={16} />
            </button>
          </form>
        )}
        {modal === "contact" && (
          <form onSubmit={contact}>
            <p className="modal-intro">
              Kirim permohonan akses ke channel chat-ooc dengan mention role
              Direksi.
            </p>
            <label>
              Nama sesuai server
              <input
                name="name"
                required
                minLength={2}
                maxLength={80}
                placeholder="Nama karakter di server"
              />
            </label>
            <label>
              Role
              <select name="role">
                <option>Staff Management</option>
                <option>Direksi</option>
              </select>
            </label>
            <div className="info-box">
              Nama: [Nama sesuai dengan nama di per-server]
              <br />
              Role: [Staff management/Direksi]
            </div>
            <button className="button" disabled={busy}>
              {busy ? "Mengirim…" : "Kirim permohonan"}
              <MessageCircle size={17} />
            </button>
          </form>
        )}
        {modal === "board" && (
          <>
            <p className="modal-intro">
              Excalidraw · Gambar, teks, panah, impor gambar, dan ekspor.
              Tersimpan otomatis pada browser ini.
            </p>
            <Whiteboard />
          </>
        )}
      </Dialog>
      {toast && (
        <div role="status" className="toast">
          <ShieldCheck size={19} />
          {toast}
        </div>
      )}
    </div>
  );
}
function PageHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="page-heading">
      <div className="eyebrow">SMMC LEARNING SPACE</div>
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  );
}
