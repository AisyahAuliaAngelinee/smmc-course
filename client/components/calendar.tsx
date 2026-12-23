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
type Event = {
  id: string;
  title: string;
  type: string;
  date: string;
  time: string;
  capacity: number;
  registeredCount?: number;
  registered?: boolean;
};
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
  const [month, setMonth] = useState(
      new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    ),
    [events, setEvents] = useState<Event[]>([]),
    [open, setOpen] = useState(false),
    [selected, setSelected] = useState<Event | null>(null),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    if (demo) {
      try {
        setEvents(JSON.parse(localStorage.getItem("smmc-events") || "[]"));
      } catch {}
    } else
      fetch("/api/events")
        .then((r) => {
          if (!r.ok) throw Error("Gagal memuat");
          return r.json();
        })
        .then(setEvents)
        .catch(() => setMessage("Agenda belum dapat dimuat."));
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
        throw Error("Pilih jadwal mendatang.");
      let event = { ...data, id: crypto.randomUUID() } as Event;
      if (!demo) {
        const r = await fetch("/api/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!r.ok)
          throw Error((await r.json()).message || "Agenda gagal dibuat");
        event = { ...(await r.json()), registeredCount: 0 };
      }
      save([...events, event]);
      setOpen(false);
      setMessage("Agenda berhasil diterbitkan.");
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
      if (selected.registered) throw Error("Kamu sudah terdaftar.");
      if (isFull(selected)) throw Error("Kapasitas agenda sudah penuh.");
      if (!demo) {
        const r = await fetch(`/api/events/${selected.id}/join`, {
          method: "POST",
        });
        if (!r.ok) throw Error((await r.json()).message || "Pendaftaran gagal");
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
          ? "Pendaftaran demo tersimpan di browser."
          : "Pendaftaran berhasil.",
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
          {month.toLocaleDateString("id-ID", {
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
              <Plus size={15} /> Agenda baru
            </button>
          )}
          <button
            aria-label="Bulan sebelumnya"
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
            Hari ini
          </button>
          <button
            aria-label="Bulan berikutnya"
            onClick={() =>
              setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))
            }
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      {message && (
        <p role="status" className="info-box">
          {message}
        </p>
      )}
      <div className="calendar">
        {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => (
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
                      <small>{a.status}</small>
                    </div>
                  ))}
              </div>
            );
          },
        )}
      </div>
      <p className="footnote">
        Jadwal dalam WIB. Agenda pelatihan dan pendaftaran diterbitkan oleh
        Diklat.
      </p>
      <Dialog
        title={open ? "Terbitkan agenda" : selected?.title || "Agenda"}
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
              Judul agenda
              <input name="title" required minLength={3} maxLength={120} />
            </label>
            <div className="form-grid">
              <label>
                Jenis
                <select name="type">
                  <option>Pelatihan</option>
                  <option>Pendaftaran calon baru</option>
                  <option>Ujian bersama</option>
                </select>
              </label>
              <label>
                Kapasitas peserta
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
                Tanggal
                <input name="date" type="date" required />
              </label>
              <label>
                Waktu WIB
                <input name="time" type="time" step="3600" required />
              </label>
            </div>
            <button className="button" disabled={busy}>
              Terbitkan agenda <CalendarDays size={16} />
            </button>
          </form>
        ) : (
          selected && (
            <>
              <p className="modal-intro">
                {selected.type} · {selected.date} · {selected.time} WIB
              </p>
              <div className="info-box">
                <Users size={16} /> {selected.registeredCount ?? 0} /{" "}
                {selected.capacity} peserta terdaftar
              </div>
              <button
                className="button"
                disabled={busy || selected.registered || isFull(selected)}
                onClick={join}
              >
                {selected.registered
                  ? "Sudah terdaftar"
                  : isFull(selected)
                    ? "Kapasitas penuh"
                    : "Ikuti pembelajaran / kegiatan"}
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
