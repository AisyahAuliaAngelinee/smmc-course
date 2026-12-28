"use client";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Users,
} from "lucide-react";
import { Dialog } from "./ui/dialog";
import type { Appointment } from "@/lib/content";
import { usePreferences } from "@/lib/preferences";
export type Event = {
  id: string;
  title: string;
  type: string;
  date: string;
  time: string;
  capacity: number;
  registeredCount?: number;
  registered?: boolean;
};
// Agenda dari server, atau dari browser pada mode demo.
export async function loadEvents(demo: boolean): Promise<Event[]> {
  if (demo) return JSON.parse(localStorage.getItem("smmc-events") || "[]");
  const r = await fetch("/api/events");
  if (!r.ok) throw Error("Gagal memuat");
  return r.json();
}
const isFull = (e: Event) => (e.registeredCount ?? 0) >= e.capacity;
export default function Calendar({
  appointments,
  staff,
  demo,
}: {
  appointments: Appointment[];
  staff: boolean;
  demo: boolean;
}) {
  const { tr, tv, te, locale } = usePreferences();
  const [month, setMonth] = useState(
      new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    ),
    [events, setEvents] = useState<Event[]>([]),
    [open, setOpen] = useState(false),
    [selected, setSelected] = useState<Event | null>(null),
    [message, setMessage] = useState(""),
    [loadFailed, setLoadFailed] = useState(false),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    loadEvents(demo)
      .then(setEvents)
      .catch(() => setLoadFailed(true));
  }, [demo]);
  function save(list: Event[]) {
    setEvents(list);
    if (demo) localStorage.setItem("smmc-events", JSON.stringify(list));
  }
  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const data = { ...f, capacity: Number(f.capacity) };
    try {
      if (new Date(`${f.date}T${f.time}:00+07:00`).getTime() <= Date.now())
        throw Error(tr("Pilih jadwal mendatang.", "Choose a future time."));
      let event = { ...data, id: crypto.randomUUID() } as Event;
      if (!demo) {
        const r = await fetch("/api/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!r.ok)
          throw Error(te((await r.json()).message || "Agenda gagal dibuat"));
        event = { ...(await r.json()), registeredCount: 0 };
      }
      save([...events, event]);
      setOpen(false);
      setMessage(tr("Agenda berhasil diterbitkan.", "Event published."));
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function join() {
    if (!selected) return;
    setBusy(true);
    try {
      if (selected.registered)
        throw Error(tr("Kamu sudah terdaftar.", "You are already registered."));
      if (isFull(selected))
        throw Error(tr("Kapasitas agenda sudah penuh.", "This event is full."));
      if (!demo) {
        const r = await fetch(`/api/events/${selected.id}/join`, {
          method: "POST",
        });
        if (!r.ok)
          throw Error(te((await r.json()).message || "Pendaftaran gagal"));
      }
      const joined = {
        ...selected,
        registered: true,
        registeredCount: (selected.registeredCount ?? 0) + 1,
      };
      save(events.map((e) => (e.id === selected.id ? joined : e)));
      setSelected(joined);
      setMessage(
        demo
          ? tr(
              "Pendaftaran demo tersimpan di browser.",
              "Demo registration saved in this browser.",
            )
          : tr("Pendaftaran berhasil.", "You are registered."),
      );
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="calendar-head">
        <h2>
          {month.toLocaleDateString(locale, {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <div className="inline-actions">
          {staff && (
            <button
              onClick={() => {
                setMessage("");
                setOpen(true);
              }}
            >
              <Plus size={15} /> {tr("Agenda baru", "New event")}
            </button>
          )}
          <button
            aria-label={tr("Bulan sebelumnya", "Previous month")}
            onClick={() =>
              setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))
            }
          >
            <ChevronLeft />
          </button>
          <button
            onClick={() =>
              setMonth(
                new Date(new Date().getFullYear(), new Date().getMonth(), 1),
              )
            }
          >
            {tr("Hari ini", "Today")}
          </button>
          <button
            aria-label={tr("Bulan berikutnya", "Next month")}
            onClick={() =>
              setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))
            }
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      {loadFailed && (
        <p role="status" className="info-box">
          {tr("Agenda belum dapat dimuat.", "Events could not be loaded.")}
        </p>
      )}
      {message && (
        <p role="status" className="info-box">
          {message}
        </p>
      )}
      <div className="calendar">
        {tr("Sen Sel Rab Kam Jum Sab Min", "Mon Tue Wed Thu Fri Sat Sun")
          .split(" ")
          .map((d) => (
            <div className="weekday" key={d}>
              {d}
            </div>
          ))}
        {Array.from({ length: (month.getDay() + 6) % 7 }, (_, i) => (
          <div className="day muted" key={"e" + i} />
        ))}
        {Array.from(
          {
            length: new Date(
              month.getFullYear(),
              month.getMonth() + 1,
              0,
            ).getDate(),
          },
          (_, i) => {
            const date = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`;
            return (
              <div className="day" key={i}>
                <span>{i + 1}</span>
                {events
                  .filter((e) => e.date === date)
                  .map((e) => (
                    <button
                      key={e.id}
                      onClick={() => {
                        setSelected(e);
                        setMessage("");
                      }}
                    >
                      {e.time} · {e.title}
                    </button>
                  ))}
                {appointments
                  .filter(
                    (a) =>
                      a.date === date &&
                      !["Ditolak", "Dibatalkan"].includes(a.status),
                  )
                  .map((a) => (
                    <div className="calendar-appointment" key={a.id}>
                      {a.time} · {a.title}
                      <small>{tv(a.status)}</small>
                    </div>
                  ))}
              </div>
            );
          },
        )}
      </div>
      <p className="footnote">
        {tr(
          "Jadwal dalam WIB. Agenda pelatihan dan pendaftaran diterbitkan oleh Diklat.",
          "Times are in WIB. Training and registration events are published by Diklat.",
        )}
      </p>
      <Dialog
        title={
          open
            ? tr("Terbitkan agenda", "Publish event")
            : selected?.title || "Agenda"
        }
        open={open || !!selected}
        onOpenChange={(v) => {
          if (!v) {
            setOpen(false);
            setSelected(null);
          }
        }}
      >
        {open ? (
          <form onSubmit={create}>
            <label>
              {tr("Judul agenda", "Event title")}
              <input name="title" required minLength={3} maxLength={120} />
            </label>
            <div className="form-grid">
              <label>
                {tr("Jenis", "Type")}
                <select name="type">
                  <option value="Pelatihan">{tv("Pelatihan")}</option>
                  <option value="Pendaftaran calon baru">
                    {tv("Pendaftaran calon baru")}
                  </option>
                  <option value="Ujian bersama">{tv("Ujian bersama")}</option>
                </select>
              </label>
              <label>
                {tr("Kapasitas peserta", "Capacity")}
                <input
                  name="capacity"
                  type="number"
                  min="1"
                  max="200"
                  defaultValue="20"
                  required
                />
              </label>
              <label>
                {tr("Tanggal", "Date")}
                <input name="date" type="date" required />
              </label>
              <label>
                {tr("Waktu WIB", "Time (WIB)")}
                <input name="time" type="time" step="3600" required />
              </label>
            </div>
            <button className="button" disabled={busy}>
              {tr("Terbitkan agenda", "Publish event")}{" "}
              <CalendarDays size={16} />
            </button>
          </form>
        ) : (
          selected && (
            <>
              <p className="modal-intro">
                {tv(selected.type)} · {selected.date} · {selected.time} WIB
              </p>
              <div className="info-box">
                <Users size={16} /> {selected.registeredCount ?? 0} /{" "}
                {selected.capacity}{" "}
                {tr("peserta terdaftar", "participants registered")}
              </div>
              <button
                className="button"
                disabled={busy || selected.registered || isFull(selected)}
                onClick={join}
              >
                {selected.registered
                  ? tr("Sudah terdaftar", "Already registered")
                  : isFull(selected)
                    ? tr("Kapasitas penuh", "Full")
                    : tr(
                        "Ikuti pembelajaran / kegiatan",
                        "Join this session / event",
                      )}
              </button>
            </>
          )
        )}
        {message && (
          <p role="status" className="modal-intro">
            {message}
          </p>
        )}
      </Dialog>
    </>
  );
}
