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
import { Button } from "./ui/button";
import ManageActions from "./manage-actions";
import { api } from "@/lib/api";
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
    // "new" untuk agenda baru, atau agenda yang sedang diubah.
    [form, setForm] = useState<Event | "new" | null>(null),
    // Tanggal awal formulir saat event dibuat dari kotak tanggal.
    [day, setDay] = useState(""),
    [selected, setSelected] = useState<Event | null>(null),
    [message, setMessage] = useState(""),
    [loadFailed, setLoadFailed] = useState(false),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    loadEvents(demo)
      .then(setEvents)
      .catch(() => setLoadFailed(true));
  }, [demo]);
  const draft = form === "new" ? null : form;
  // Tanggal hari ini dalam WIB; tanggal yang sudah lewat tidak dapat dipilih.
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });
  function create(date = "") {
    setMessage("");
    setDay(date);
    setForm("new");
  }
  function save(list: Event[]) {
    setEvents(list);
    if (demo) localStorage.setItem("smmc-events", JSON.stringify(list));
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const data = { ...f, capacity: Number(f.capacity) };
    try {
      const moved = f.date !== draft?.date || f.time !== draft?.time;
      if (
        moved &&
        new Date(`${f.date}T${f.time}:00+07:00`).getTime() <= Date.now()
      )
        throw Error(tr("Pilih jadwal mendatang.", "Choose a future time."));
      if (draft) {
        if (!demo) await api("PUT", "/events/" + draft.id, data);
        save(events.map((x) => (x.id === draft.id ? { ...x, ...data } : x)));
        setMessage(tr("Event diperbarui.", "Event updated."));
      } else {
        const event = demo
          ? { ...data, id: crypto.randomUUID() }
          : { ...(await api("POST", "/events", data)), registeredCount: 0 };
        save([...events, event as Event]);
        setMessage(tr("Event berhasil diterbitkan.", "Event published."));
      }
      setForm(null);
      setSelected(null);
    } catch (e) {
      setMessage(te((e as Error).message));
    } finally {
      setBusy(false);
    }
  }
  async function remove(id: string) {
    try {
      if (!demo) await api("DELETE", "/events/" + id);
      save(events.filter((e) => e.id !== id));
      setSelected(null);
      setMessage(tr("Event dihapus.", "Event deleted."));
    } catch (e) {
      setMessage(te((e as Error).message));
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
      {staff && (
        <Button className="calendar-add" onClick={() => create()}>
          <Plus size={17} /> {tr("Buat event", "Create event")}
        </Button>
      )}
      <div className="calendar-head">
        <h2>
          {month.toLocaleDateString(locale, {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <div className="inline-actions">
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
                {staff && date >= today && (
                  <button
                    className="day-add"
                    aria-label={`${tr("Buat event tanggal", "Create event on")} ${date}`}
                    title={tr("Buat event", "Create event")}
                    onClick={() => create(date)}
                  >
                    <Plus size={13} />
                  </button>
                )}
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
          form
            ? draft
              ? tr("Ubah event", "Edit event")
              : tr("Terbitkan event", "Publish event")
            : selected?.title || "Agenda"
        }
        open={!!form || !!selected}
        onOpenChange={(v) => {
          if (!v) {
            setForm(null);
            setSelected(null);
          }
        }}
      >
        {form ? (
          <form onSubmit={submit}>
            <label>
              {tr("Judul event", "Event title")}
              <input
                name="title"
                defaultValue={draft?.title}
                required
                minLength={3}
                maxLength={120}
              />
            </label>
            <div className="form-grid">
              <label>
                {tr("Jenis", "Type")}
                <select name="type" defaultValue={draft?.type}>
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
                  defaultValue={draft?.capacity ?? 20}
                  required
                />
              </label>
              <label>
                {tr("Tanggal", "Date")}
                <input
                  name="date"
                  type="date"
                  defaultValue={draft?.date ?? day}
                  required
                />
              </label>
              <label>
                {tr("Waktu WIB", "Time (WIB)")}
                <input
                  name="time"
                  type="time"
                  step="3600"
                  defaultValue={draft?.time}
                  required
                />
              </label>
            </div>
            <button className="button" disabled={busy}>
              {draft
                ? tr("Simpan perubahan", "Save changes")
                : tr("Terbitkan event", "Publish event")}{" "}
              <CalendarDays size={16} />
            </button>
          </form>
        ) : (
          selected && (
            <>
              {staff && (
                <ManageActions
                  label={selected.title}
                  onEdit={() => {
                    setMessage("");
                    setForm(selected);
                  }}
                  onDelete={() => remove(selected.id)}
                />
              )}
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
