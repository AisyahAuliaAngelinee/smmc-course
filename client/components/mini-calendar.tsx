"use client";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import type { Appointment } from "@/lib/content";
import { usePreferences } from "@/lib/preferences";
import { loadEvents, type Event } from "./calendar";
const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
export default function MiniCalendar({
  appointments,
  demo,
  onOpen,
  onCreate,
}: {
  appointments: Appointment[];
  demo: boolean;
  onOpen: () => void;
  onCreate: () => void;
}) {
  const { tr, tv, locale } = usePreferences();
  const [events, setEvents] = useState<Event[]>([]);
  // Tanggal diisi setelah tampil di browser karena halaman dirender lebih dulu saat build.
  const [now, setNow] = useState<Date | null>(null);
  const [month, setMonth] = useState<Date | null>(null);
  useEffect(() => {
    // Semua jadwal memakai WIB, apa pun zona waktu perangkat.
    const wib = new Date(
      new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" }),
    );
    setNow(wib);
    setMonth(new Date(wib.getFullYear(), wib.getMonth(), 1));
    loadEvents(demo)
      .then(setEvents)
      .catch(() => {});
  }, [demo]);
  if (!now || !month)
    return <section className="mini-calendar" aria-busy="true" />;
  const today = iso(now),
    current = `${today} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const items = [
    ...appointments
      .filter((a) => !["Ditolak", "Dibatalkan"].includes(a.status))
      .map((a) => ({
        id: a.id,
        title: a.title,
        owner: tv(a.mentor),
        at: `${a.date} ${a.time}`,
        done: a.status === "Disetujui" && `${a.date} ${a.time}` < current,
        approved: a.status === "Disetujui",
        status: tv(a.status),
      })),
    ...events.map((e) => ({
      id: e.id,
      title: e.title,
      owner: tv(e.type),
      at: `${e.date} ${e.time}`,
      done: `${e.date} ${e.time}` < current,
      approved: true,
      status: e.registered
        ? tr("Terdaftar", "Registered")
        : tr("Terbuka", "Open"),
    })),
  ].sort((a, b) => a.at.localeCompare(b.at));
  const marked = new Set(items.map((i) => i.at.slice(0, 10)));
  // Yang akan datang lebih dulu; sisa tempat diisi agenda terakhir yang sudah lewat.
  const list = [
    ...items.filter((i) => i.at >= current),
    ...items.filter((i) => i.at < current).reverse(),
  ].slice(0, 4);
  const move = (n: number) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  const weeks = Math.ceil(
    (month.getDay() +
      new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()) /
      7,
  );
  return (
    <section className="mini-calendar">
      <div className="mini-head">
        <h2 aria-live="polite">
          {month.toLocaleDateString(locale, { month: "long", year: "numeric" })}
        </h2>
        <button
          aria-label={tr("Bulan sebelumnya", "Previous month")}
          onClick={() => move(-1)}
        >
          <ChevronLeft size={17} />
        </button>
        <button
          aria-label={tr("Bulan berikutnya", "Next month")}
          onClick={() => move(1)}
        >
          <ChevronRight size={17} />
        </button>
      </div>
      <div className="mini-grid">
        {tr("Mg Sn Sl Rb Km Jm Sb", "Su Mo Tu We Th Fr Sa")
          .split(" ")
          .map((d) => (
            <span className="mini-weekday" key={d}>
              {d}
            </span>
          ))}
        {Array.from({ length: weeks * 7 }, (_, i) => {
          const d = new Date(
            month.getFullYear(),
            month.getMonth(),
            i - month.getDay() + 1,
          );
          const date = iso(d),
            busy = marked.has(date);
          return (
            <span
              key={date}
              className={
                "mini-day" +
                (d.getMonth() !== month.getMonth() ? " outside" : "") +
                (busy ? " busy" : "") +
                (date === today ? " today" : "")
              }
              aria-current={date === today ? "date" : undefined}
            >
              {d.getDate()}
              {busy && (
                <span className="sr-only">
                  {tr(", ada agenda", ", has a session")}
                </span>
              )}
            </span>
          );
        })}
      </div>
      <div className="mini-upcoming">
        <h3>{tr("Agenda terdekat", "Upcoming")}</h3>
        <button
          className="text-button"
          aria-label={tr("Buka kalender", "Open calendar")}
          onClick={onOpen}
        >
          <ArrowUpRight size={18} />
        </button>
      </div>
      {list.map((i) => (
        <div className="mini-item" key={i.id}>
          <span className="mini-initials" aria-hidden="true">
            {initials(i.owner)}
          </span>
          <div>
            <h4>{i.title}</h4>
            <p>
              {i.at.slice(11)} WIB · {i.owner}
            </p>
          </div>
          <div className="mini-meta">
            <span className={i.approved ? "pill approved" : "pill"}>
              {i.done ? tr("Selesai", "Done") : i.status}
            </span>
            <time dateTime={i.at.slice(0, 10)}>
              {new Date(i.at.slice(0, 10) + "T00:00:00").toLocaleDateString(
                locale,
                { day: "numeric", month: "short", year: "numeric" },
              )}
            </time>
          </div>
        </div>
      ))}
      {!list.length && (
        <p>
          {tr(
            "Belum ada agenda. Buat appointment pertamamu.",
            "Nothing scheduled yet. Create your first appointment.",
          )}
        </p>
      )}
      <button className="text-button" onClick={onCreate}>
        {tr("Buat appointment", "Create appointment")} <Plus size={15} />
      </button>
    </section>
  );
}
