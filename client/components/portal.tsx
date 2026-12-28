"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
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
import Anatomy from "./anatomy";
import Calendar from "./calendar";
import MiniCalendar from "./mini-calendar";
import Preferences from "./preferences";
import { usePreferences } from "@/lib/preferences";
import { DEMO_ROLE_KEY, demo } from "@/lib/demo";
import {
  courses,
  guides,
  demoAppointments,
  type Appointment,
  type Material,
} from "@/lib/content";
const Whiteboard = dynamic(() => import("./whiteboard"), {
  ssr: false,
  loading: () => <p>…</p>,
});
const nav = [
  ["dashboard", { id: "Ringkasan", en: "Overview" }, LayoutDashboard],
  ["course", { id: "Course", en: "Course" }, BookOpen],
  ["appointment", { id: "Appointment", en: "Appointment" }, CalendarDays],
  ["anatomy", { id: "Anatomi 3D", en: "3D Anatomy" }, Activity],
  ["calendar", { id: "Kalender", en: "Calendar" }, CalendarDays],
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
export default function Portal() {
  const { tr, tx, tv, te } = usePreferences();
  const [page, setPage] = useState("dashboard"),
    [search, setSearch] = useState(""),
    [role, setRole] = useState("student"),
    [menu, setMenu] = useState(false),
    [collapsed, setCollapsed] = useState(false),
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
      setCollapsed(localStorage.getItem("smmc-sidebar") === "collapsed");
    } catch {}
    const params = new URLSearchParams(location.search);
    const loginError = params.get("login_error");
    if (loginError) setToast(te(loginError));
    if (params.has("contact")) setModal("contact");
    if (loginError || params.has("contact")) {
      params.delete("login_error");
      params.delete("contact");
      const query = params.toString();
      history.replaceState(
        null,
        "",
        location.pathname + (query ? "?" + query : "") + location.hash,
      );
    }
    if (demo) {
      try {
        if (sessionStorage.getItem(DEMO_ROLE_KEY) === "staff") setRole("staff");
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
  // Di ponsel sidebar berupa laci; di layar lebar menyusut menjadi ikon.
  function toggleSidebar() {
    if (matchMedia("(max-width: 700px)").matches) {
      setMenu(!menu);
      return;
    }
    setCollapsed(!collapsed);
    try {
      localStorage.setItem("smmc-sidebar", collapsed ? "open" : "collapsed");
    } catch {}
  }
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
        throw Error(
          tr(
            "Pilih jam bulat pada tanggal mendatang.",
            "Choose a full hour on a future date.",
          ),
        );
      if (
        appointments.some(
          (x) =>
            x.mentor === a.mentor &&
            x.date === a.date &&
            x.time === a.time &&
            !["Ditolak", "Dibatalkan"].includes(x.status),
        )
      )
        throw Error(
          tr(
            "Slot mentor sudah dipesan.",
            "This mentor slot is already booked.",
          ),
        );
      if (demo) {
        persist([...appointments, a]);
        setToast(
          tr(
            "Appointment demo tersimpan di perangkat ini.",
            "Demo appointment saved on this device.",
          ),
        );
      } else {
        const r = await fetch("/api/appointments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!r.ok)
          throw new Error(te((await r.json()).message || "Gagal menyimpan"));
        persist([...appointments, await r.json()]);
        setToast(
          tr("Pengajuan appointment terkirim.", "Appointment request sent."),
        );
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
          throw Error(te((await r.json()).message || "Materi gagal disimpan"));
        item = await r.json();
      }
      const updated = [...materials, item];
      setMaterials(updated);
      if (demo) localStorage.setItem("smmc-materials", JSON.stringify(updated));
      setSelected(item.courseId);
      setModal("course");
      setToast(tr("Materi berhasil diterbitkan.", "Material published."));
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
        if (!r.ok)
          throw Error(
            tr(
              "Tidak dapat memperbarui appointment",
              "Could not update the appointment",
            ),
          );
      }
      persist(appointments.map((a) => (a.id === id ? { ...a, status } : a)));
      setToast(
        tr("Status appointment diperbarui", "Appointment status updated"),
      );
    } catch (e) {
      setToast((e as Error).message);
    }
  }
  async function contact(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (demo) {
      setToast(
        tr(
          "Mode demo: tidak ada pesan yang dikirim ke Discord.",
          "Demo mode: no message was sent to Discord.",
        ),
      );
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
        throw Error(te((await r.json()).message || "Pesan belum terkirim"));
      setToast(
        tr("Permohonan terkirim ke chat-ooc.", "Request sent to chat-ooc."),
      );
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
    (c.title + " " + tx(c.desc) + " " + tx(c.category))
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const staff = role === "staff";
  return (
    <div className={collapsed ? "app-shell collapsed" : "app-shell"}>
      <aside id="sidebar" className={menu ? "sidebar mobile-open" : "sidebar"}>
        <a className="brand" href="/" aria-label="SMMC Course">
          <span className="brand-mark">
            <Activity size={25} />
          </span>
          <span className="sidebar-text">
            SMMC<span className="brand-sub">COURSE</span>
          </span>
        </a>
        <div className="workspace-label">
          {tr("RUANG BELAJAR", "LEARNING SPACE")}
        </div>
        <nav>
          {nav.map(([key, name, Icon]) => {
            const label = tx(name);
            return (
              <button
                key={key}
                className={page === key ? "nav-item active" : "nav-item"}
                onClick={() => go(key)}
                aria-label={label}
                title={collapsed ? label : undefined}
              >
                <Icon size={19} />
                <span className="sidebar-text">{label}</span>
                {key === "course" && <span className="nav-count">4</span>}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          {staff && <span className="avatar">DK</span>}
          <div className="sidebar-text">
            <strong>
              {demo ? "Preview SMMC" : user?.name || tr("Tamu", "Guest")}
            </strong>
            <small>
              {demo
                ? "Demo workspace"
                : role === "staff"
                  ? "FTO / Diklat"
                  : tr("Ruang belajar", "Learning space")}
            </small>
          </div>
          {user && (
            <button
              aria-label={tr("Keluar", "Log out")}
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
      {menu && (
        <button
          className="sidebar-backdrop"
          aria-label="Tutup sidebar"
          onClick={() => setMenu(false)}
        />
      )}
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button menu-toggle"
              onClick={toggleSidebar}
              aria-label={tr("Buka atau tutup sidebar", "Toggle sidebar")}
              aria-controls="sidebar"
            >
              <Menu size={20} />
            </button>
            <span>{tr("Ruang kerja", "Workspace")}</span>
            <ChevronRight size={14} />
            <strong>{tx((nav.find((n) => n[0] === page) || nav[0])[1])}</strong>
          </div>
          <div className="header-actions">
            <Preferences />
            {demo && staff && (
              <button
                className="button button-sm secondary"
                onClick={() => {
                  sessionStorage.removeItem(DEMO_ROLE_KEY);
                  setRole("student");
                  setModal(null);
                }}
              >
                <LogOut size={15} /> {tr("Keluar Diklat", "Leave Diklat")}
              </button>
            )}
            {!staff && !user && (
              <Link className="button button-sm" href="/login">
                <GraduationCap size={15} /> {tr("Untuk Diklat", "For Diklat")}
              </Link>
            )}
            {staff && (
              <>
                <span className="header-divider" />
                <span className="avatar small">DK</span>
              </>
            )}
          </div>
        </header>
        <main>
          {demo && (
            <div className="demo-note">
              <span className="status-dot" />{" "}
              {tr(
                "Preview lokal · Data simulasi",
                "Local preview · Simulated data",
              )}{" "}
              <span>
                {tr("Belajar. Berlatih. Peduli.", "Learn. Practice. Care.")}
              </span>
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
                      <h1>E-learning RSSM</h1>
                      <p>
                        {tr(
                          "Setiap langkah belajar membawa kita lebih dekat pada pelayanan yang lebih baik.",
                          "Every step of learning brings us closer to better care.",
                        )}
                      </p>
                    </div>
                    <button
                      className="button secondary"
                      onClick={() => go("calendar")}
                    >
                      <CalendarDays size={17} />{" "}
                      {tr("Lihat jadwal", "View schedule")}
                    </button>
                  </section>
                  <section className="hero">
                    <div className="hero-copy">
                      <span className="hero-tag">
                        <Sparkles size={14} />{" "}
                        {tr("PERJALANAN BELAJARMU", "YOUR LEARNING JOURNEY")}
                      </span>
                      <h2>
                        {tr("Ilmu yang bertumbuh.", "Knowledge that grows.")}
                        <br />
                        {tr(
                          "Kepedulian yang berdampak.",
                          "Care that makes a difference.",
                        )}
                      </h2>
                      <p>
                        {tr(
                          "Mulai perjalanan medismu dengan materi terarah, mentor berpengalaman, dan praktik yang bermakna.",
                          "Start your medical journey with guided material, experienced mentors and meaningful practice.",
                        )}
                      </p>
                      <Button className="light" onClick={() => go("course")}>
                        {tr("Jelajahi course", "Explore courses")}{" "}
                        <ArrowRight size={17} />
                      </Button>
                      <div className="hero-foot">
                        <span className="avatar-stack">
                          <i>F</i>
                          <i>D</i>
                          <i>M</i>
                        </span>
                        <span>
                          {tr(
                            "Dibimbing oleh tim FTO & Diklat SMMC",
                            "Guided by the SMMC FTO & Diklat team",
                          )}
                        </span>
                      </div>
                    </div>
                    <div className="hero-art" aria-hidden="true">
                      <div className="orbit orbit-one" />
                      <div className="orbit orbit-two" />
                      <div className="floating-pill pill-one">
                        <ShieldCheck size={19} />{" "}
                        {tr("Belajar dengan tujuan", "Learn with purpose")}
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
                          <Check size={15} />{" "}
                          {tr(
                            "Siap membawa perubahan",
                            "Ready to make a difference",
                          )}
                        </span>
                      </div>
                      <div className="floating-pill pill-two">
                        <GraduationCap size={23} />
                        <div>
                          <b>
                            {tr("Selangkah lebih dekat", "One step closer")}
                          </b>
                          <small>
                            {tr("ke babak berikutnya", "to your next chapter")}
                          </small>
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
                          4{" "}
                          <small>
                            {tr("jenjang pembelajaran", "learning levels")}
                          </small>
                        </b>
                        <p>
                          {tr(
                            "Perjalanan dari dasar hingga spesialis",
                            "From the basics to specialist",
                          )}
                        </p>
                      </div>
                    </div>
                    <div>
                      <span className="stat-icon blue">
                        <ClipboardCheck />
                      </span>
                      <div>
                        <b>
                          {done.length}{" "}
                          <small>
                            {tr("materi selesai", "materials completed")}
                          </small>
                        </b>
                        <p>
                          {tr(
                            "Terus lanjutkan langkah kecilmu",
                            "Keep taking small steps",
                          )}
                        </p>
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
                          <small>
                            {tr("agenda belajar", "study sessions")}
                          </small>
                        </b>
                        <p>
                          {tr(
                            "Siapkan diri untuk sesi berikutnya",
                            "Get ready for your next session",
                          )}
                        </p>
                      </div>
                    </div>
                  </section>
                  <div className="section-heading">
                    <div>
                      <h2>
                        {tr(
                          "Temukan jalur belajarmu",
                          "Find your learning path",
                        )}
                      </h2>
                      <p>
                        {tr(
                          "Kurikulum bertahap untuk setiap perjalanan karier medis.",
                          "A step-by-step curriculum for every medical career.",
                        )}
                      </p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => go("course")}
                    >
                      {tr("Semua course", "All courses")}{" "}
                      <ArrowRight size={16} />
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
                            <span className="level-label">
                              {tx(c.category)}
                            </span>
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
                              {tr("JALUR BELAJAR", "LEARNING PATH")}
                            </span>
                            <h3>
                              {c.title}
                              <ArrowUpRight size={19} />
                            </h3>
                            <p>{tx(c.desc)}</p>
                            <div className="course-meta">
                              <span>
                                <BookOpen size={13} />
                                {c.lessons} {tr("materi", "lessons")}*
                              </span>
                              <span>
                                <Clock size={13} />
                                {tx(c.duration)}*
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
                          <h2>
                            {tr("Panduan sehari-hari", "Everyday guides")}
                          </h2>
                          <p>
                            {tr(
                              "Hal penting untuk memulai duty dengan percaya diri.",
                              "The essentials for starting duty with confidence.",
                            )}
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
                                <h4>{tx(g.title)}</h4>
                                <p>{tx(g.subtitle)}</p>
                              </div>
                              <ChevronRight size={17} />
                            </button>
                          );
                        })}
                      </div>
                    </section>
                    <MiniCalendar
                      appointments={appointments}
                      demo={demo}
                      onOpen={() => go("calendar")}
                      onCreate={() => {
                        go("appointment");
                        setModal("appointment");
                      }}
                    />
                  </div>
                  <p className="footnote">
                    {tr(
                      "*Rancangan kurikulum dan estimasi durasi. Materi di luar panduan referensi menunggu publikasi Diklat.",
                      "*Draft curriculum and estimated durations. Material beyond the reference guides is awaiting publication by Diklat.",
                    )}
                  </p>
                </>
              )}
              {page === "course" && (
                <>
                  <PageHeading
                    title="Course"
                    description={tr(
                      "Satu perjalanan, banyak kesempatan untuk bertumbuh.",
                      "One journey, many chances to grow.",
                    )}
                  />
                  <div className="toolbar">
                    <div className="search">
                      <Search size={18} />
                      <input
                        aria-label={tr("Cari course", "Search courses")}
                        placeholder={tr(
                          "Cari jenjang atau materi…",
                          "Search levels or material…",
                        )}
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
                        <Plus size={17} /> {tr("Tambah materi", "Add material")}
                      </Button>
                    ) : (
                      <span>
                        {filtered.length}{" "}
                        {tr("jalur belajar", "learning paths")}
                      </span>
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
                            <span className="level-label">
                              {tx(c.category)}
                            </span>
                            <div className="art-circle">
                              <Icon size={76} strokeWidth={1.3} />
                            </div>
                          </div>
                          <div className="course-body">
                            <h3>
                              {c.title}
                              <ArrowUpRight size={19} />
                            </h3>
                            <p>{tx(c.desc)}</p>
                            <div className="course-meta">
                              {c.lessons}{" "}
                              {tr("materi direncanakan", "lessons planned")} ·{" "}
                              {tx(c.duration)} {tr("estimasi", "estimated")}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {!filtered.length && (
                    <div className="empty">
                      {tr(
                        "Tidak ada course yang cocok dengan pencarian.",
                        "No courses match your search.",
                      )}
                    </div>
                  )}
                </>
              )}
              {page === "appointment" && (
                <>
                  <PageHeading
                    title={
                      role === "staff"
                        ? tr("Kelola appointment", "Manage appointments")
                        : "Appointment"
                    }
                    description={tr(
                      "Jadwalkan pembelajaran atau evaluasi kenaikan jabatan bersama mentor.",
                      "Schedule a learning session or promotion evaluation with a mentor.",
                    )}
                  />
                  <Button onClick={() => setModal("appointment")}>
                    <Plus size={17} />{" "}
                    {tr("Buat appointment", "Create appointment")}
                  </Button>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>{tr("Agenda", "Session")}</th>
                          <th>{tr("Jenis", "Type")}</th>
                          <th>{tr("Jadwal", "Schedule")}</th>
                          <th>Mentor</th>
                          <th>Status</th>
                          <th>{tr("Aksi", "Action")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {appointments.map((a) => (
                          <tr key={a.id}>
                            <td>
                              <strong>{a.title}</strong>
                              {staff && a.name && <small>{a.name}</small>}
                            </td>
                            <td>{tv(a.type)}</td>
                            <td>
                              {a.date}
                              <small>{a.time} WIB</small>
                            </td>
                            <td>{tv(a.mentor)}</td>
                            <td>
                              <span
                                className={
                                  "badge " +
                                  (a.status === "Disetujui" ? "approved" : "")
                                }
                              >
                                {tv(a.status)}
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
                                    {tr("Setujui", "Approve")}
                                  </button>
                                  <button
                                    onClick={() =>
                                      changeStatus(a.id, "Ditolak")
                                    }
                                  >
                                    {tr("Tolak", "Reject")}
                                  </button>
                                </div>
                              ) : a.status === "Menunggu" ? (
                                <button
                                  className="text-button"
                                  onClick={() =>
                                    changeStatus(a.id, "Dibatalkan")
                                  }
                                >
                                  {tr("Batalkan", "Cancel")}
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
                      <div className="empty">
                        {tr("Belum ada appointment.", "No appointments yet.")}
                      </div>
                    )}
                  </div>
                </>
              )}
              {page === "calendar" && (
                <>
                  <PageHeading
                    title={tr("Kalender", "Calendar")}
                    description={tr(
                      "Rencanakan waktu untuk belajar, berlatih, dan berkembang.",
                      "Plan time to learn, practise and grow.",
                    )}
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
                    title={tr(
                      "Anatomi 3D & Studio Belajar",
                      "3D Anatomy & Learning Studio",
                    )}
                    description={tr(
                      "Eksplorasi struktur tubuh dan buat catatan visual bersama materi belajarmu.",
                      "Explore the structures of the body and make visual notes alongside your material.",
                    )}
                  />
                  <div className="toolbar">
                    <button
                      className="button"
                      onClick={() => setModal("board")}
                    >
                      <PenTool size={17} />{" "}
                      {tr("Buka kanvas anotasi", "Open annotation canvas")}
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
                    <Anatomy src={process.env.NEXT_PUBLIC_ANATOMY_URL} />
                  ) : (
                    <div className="anatomy-empty">
                      <Activity size={72} strokeWidth={1} />
                      <h2>Human Atlas 3D</h2>
                      <p>
                        {tr(
                          "Viewer siap dihubungkan setelah aset Human Atlas tersedia.",
                          "The viewer can be connected once the Human Atlas assets are available.",
                        )}
                      </p>
                      <p>
                        {tr(
                          "2.298 struktur · Model pria & wanita · Lapisan anatomi",
                          "2,298 structures · Male & female models · Anatomical layers",
                        )}
                      </p>
                      <span className="badge">
                        {tr(
                          "Unduhan aset belum tersedia pada lingkungan ini",
                          "The assets have not been downloaded in this environment",
                        )}
                      </span>
                    </div>
                  )}
                  <p className="footnote">
                    {tr(
                      "Human Atlas 3D · wangzh12023 · Kode MIT; data BodyParts3D / DBCLS dan Human Reference Atlas berlisensi CC BY 4.0. Diterjemahkan dan diringkas oleh SMMC. Untuk pembelajaran.",
                      "Human Atlas 3D · wangzh12023 · MIT code; BodyParts3D / DBCLS and Human Reference Atlas data licensed under CC BY 4.0. Translated and condensed by SMMC. For learning.",
                    )}
                  </p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
          <footer>
            © 2026 SMMC Course{" "}
            <span>
              {tr("Untuk pelayanan yang lebih baik.", "Made for better care.")}{" "}
              <span className="footer-dot">•</span> Satu Mimpi Medical Center
            </span>
          </footer>
        </main>
      </div>
      <Dialog
        title={
          modal === "course"
            ? activeCourse?.title || "Course"
            : modal === "guide"
              ? (guide && tx(guide.title)) || tr("Panduan", "Guide")
              : modal === "appointment"
                ? tr("Buat appointment", "Create appointment")
                : modal === "contact"
                  ? tr("Hubungi Direksi", "Contact the Board")
                  : modal === "material"
                    ? activeMaterial?.title || tr("Materi", "Material")
                    : modal === "add-material"
                      ? tr("Tambah materi", "Add material")
                      : tr("Kanvas anotasi", "Annotation canvas")
        }
        open={!!modal}
        onOpenChange={(o) => !o && setModal(null)}
      >
        {modal === "course" && activeCourse && (
          <>
            <p className="modal-intro">{tx(activeCourse.desc)}</p>
            <span className="badge">
              {tr(
                "Kurikulum awal · Menunggu publikasi Diklat",
                "Initial curriculum · Awaiting publication by Diklat",
              )}
            </span>
            <div className="lesson-list">
              {activeCourse.topics.map((t, i) => (
                <button
                  key={t.id}
                  onClick={() => {
                    if (t.guide) {
                      setSelected(t.guide);
                      setModal("guide");
                    } else
                      setToast(
                        tr(
                          "Materi ini masih dalam tahap penyusunan Diklat.",
                          "Diklat is still preparing this material.",
                        ),
                      );
                  }}
                >
                  <span className="lesson-number">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    {tx(t)}
                    <small>
                      {t.guide
                        ? tr("Panduan tersedia", "Guide available")
                        : tr("Segera tersedia", "Coming soon")}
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
                    <small>
                      {tr(
                        "Materi Diklat tersedia",
                        "Diklat material available",
                      )}
                    </small>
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
                <Plus size={16} /> {tr("Tambah materi", "Add material")}
              </button>
            )}
            <button
              className="button secondary"
              onClick={() => {
                setModal("appointment");
              }}
            >
              {tr(
                "Jadwalkan sesi dengan FTO",
                "Schedule a session with an FTO",
              )}{" "}
              <CalendarDays size={16} />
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
                {tr("Buka lampiran", "Open attachment")}{" "}
                <ExternalLink size={16} />
              </a>
            )}
            <button
              className="button secondary"
              onClick={() => setModal("course")}
            >
              {tr("Kembali ke course", "Back to course")}
            </button>
          </>
        )}
        {modal === "add-material" && staff && (
          <form onSubmit={submitMaterial}>
            <p className="modal-intro">
              {tr(
                "Materi yang diterbitkan dapat langsung dibaca oleh semua pengunjung.",
                "Published material can be read by every visitor immediately.",
              )}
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
              {tr("Judul materi", "Material title")}
              <input name="title" required minLength={3} maxLength={120} />
            </label>
            <label>
              {tr("Isi materi", "Material content")}
              <textarea
                name="content"
                required
                minLength={10}
                maxLength={20000}
                rows={8}
              />
            </label>
            <label>
              {tr("Tautan lampiran (opsional)", "Attachment link (optional)")}
              <input
                name="link"
                type="url"
                pattern="https?://.+"
                maxLength={500}
                placeholder="https://"
              />
            </label>
            <button className="button" disabled={busy}>
              {busy
                ? tr("Menyimpan…", "Saving…")
                : tr("Terbitkan materi", "Publish material")}
              <ArrowRight size={16} />
            </button>
          </form>
        )}
        {modal === "guide" && guide && (
          <>
            <p className="modal-intro">
              {tr(
                "Panduan operasional SMMC · Simulasi GTA RP",
                "SMMC operating guide · GTA RP simulation",
              )}
            </p>
            <div className="steps">
              {guide.steps.map(([t, d], i) => (
                <div className="step" key={t.id}>
                  <span>{i + 1}</span>
                  <div>
                    <h4>{tx(t)}</h4>
                    <p>{tx(d)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="info-box">{tx(guide.extra)}</div>
            <button
              className="button"
              onClick={() => {
                const updated = done.includes(guide.id)
                  ? done
                  : [...done, guide.id];
                setDone(updated);
                localStorage.setItem("smmc-progress", JSON.stringify(updated));
                setToast(
                  tr(
                    "Panduan ditandai selesai di perangkat ini.",
                    "Guide marked as completed on this device.",
                  ),
                );
              }}
            >
              <Check size={17} />
              {done.includes(guide.id)
                ? tr("Sudah dipelajari", "Completed")
                : tr("Tandai sudah dipelajari", "Mark as completed")}
            </button>
          </>
        )}
        {modal === "appointment" && (
          <form onSubmit={submitAppointment}>
            <p className="modal-intro">
              {tr(
                "Pilih waktu yang kamu inginkan. Tim Diklat akan mengonfirmasi jadwalmu.",
                "Choose the time you want. The Diklat team will confirm your schedule.",
              )}
            </p>
            {!demo && !user && (
              <label>
                {tr("Nama kamu", "Your name")}
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={80}
                  placeholder={tr(
                    "Nama karakter di server",
                    "Character name on the server",
                  )}
                />
              </label>
            )}
            <label>
              {tr("Judul agenda", "Session title")}
              <input
                name="title"
                required
                minLength={3}
                maxLength={120}
                placeholder={tr(
                  "Contoh: Evaluasi kenaikan Medical Student",
                  "Example: Medical Student promotion evaluation",
                )}
              />
            </label>
            <div className="form-grid">
              <label>
                {tr("Jenis appointment", "Appointment type")}
                <select name="type">
                  <option value="Pembelajaran">{tv("Pembelajaran")}</option>
                  <option value="Ujian kenaikan jabatan">
                    {tv("Ujian kenaikan jabatan")}
                  </option>
                  <option value="Konsultasi materi">
                    {tv("Konsultasi materi")}
                  </option>
                </select>
              </label>
              <label>
                Mentor
                <select name="mentor">
                  <option value="Tim FTO">{tv("Tim FTO")}</option>
                  <option value="Tim Diklat">{tv("Tim Diklat")}</option>
                  <option value="Direksi">{tv("Direksi")}</option>
                </select>
              </label>
              <label>
                {tr("Tanggal", "Date")}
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
                {tr("Waktu (WIB)", "Time (WIB)")}
                <input name="time" type="time" step="3600" required />
              </label>
            </div>
            <button className="button" disabled={busy}>
              {busy
                ? tr("Menyimpan…", "Saving…")
                : tr("Ajukan appointment", "Request appointment")}
              <ArrowRight size={16} />
            </button>
          </form>
        )}
        {modal === "contact" && (
          <form onSubmit={contact}>
            <p className="modal-intro">
              {tr(
                "Kirim permohonan akses ke channel chat-ooc dengan mention role Direksi.",
                "Send an access request to the chat-ooc channel, mentioning the Direksi role.",
              )}
            </p>
            <label>
              {tr("Nama sesuai server", "Name on the server")}
              <input
                name="name"
                required
                minLength={2}
                maxLength={80}
                placeholder={tr(
                  "Nama karakter di server",
                  "Character name on the server",
                )}
              />
            </label>
            <label>
              Role
              <select name="role">
                <option>Staff Management</option>
                <option value="Direksi">{tv("Direksi")}</option>
              </select>
            </label>
            <div className="info-box">
              {tr(
                "Nama: [Nama sesuai dengan nama di server]",
                "Name: [Your name on the server]",
              )}
              <br />
              Role: [Staff management/Direksi]
            </div>
            <button className="button" disabled={busy}>
              {busy
                ? tr("Mengirim…", "Sending…")
                : tr("Kirim permohonan", "Send request")}
              <MessageCircle size={17} />
            </button>
          </form>
        )}
        {modal === "board" && (
          <>
            <p className="modal-intro">
              {tr(
                "Excalidraw · Gambar, teks, panah, impor gambar, dan ekspor. Tersimpan otomatis pada browser ini.",
                "Excalidraw · Drawing, text, arrows, image import and export. Saved automatically in this browser.",
              )}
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
  const { tr } = usePreferences();
  return (
    <section className="page-heading">
      <div className="eyebrow">
        {tr("RUANG BELAJAR SMMC", "SMMC LEARNING SPACE")}
      </div>
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  );
}
