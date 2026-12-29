"use client";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type CSSProperties,
} from "react";
import type { DayProps } from "react-day-picker";
import { toast } from "sonner";
import EventDialog from "./event-dialog";
import EventForm, { type EventData } from "./event-form";
import { Button } from "./ui/button";
import { Calendar as MonthCalendar } from "./ui/calendar";
import { Dialog } from "./ui/dialog";
import { api } from "@/lib/api";
import type { Appointment } from "@/lib/content";
import { fromIso, iso, today } from "@/lib/dates";
import {
  EVENT_COLOR,
  EVENT_ICON,
  byTime,
  eventStart,
  loadEvents,
  type Event,
} from "@/lib/events";
import { icons } from "@/lib/icons";
import { usePreferences } from "@/lib/preferences";
// Kotak tanggal harus berupa komponen tetap, jadi datanya dikirim lewat context.
const Agenda = createContext<{
  events: Event[];
  appointments: Appointment[];
  staff: boolean;
  open: (event: Event) => void;
  create: (date: string) => void;
} | null>(null);
function DayCell({ day, modifiers, children, ...props }: DayProps) {
  const { tr, tv } = usePreferences();
  const agenda = useContext(Agenda)!;
  const date = iso(day.date);
  if (modifiers.outside) return <td {...props} />;
  return (
    <td {...props}>
      <div className="day-head">
        <span className="day-number">{children}</span>
        {agenda.staff && date >= today() && (
          <button
            className="day-add"
            aria-label={`${tr("Buat event tanggal", "Create event on")} ${date}`}
            title={tr("Buat event", "Create event")}
            onClick={() => agenda.create(date)}
          >
            <Plus size={13} />
          </button>
        )}
      </div>
      {agenda.events
        .filter((e) => e.date === date)
        .map((e) => {
          const Icon = icons[e.icon || EVENT_ICON] || icons[EVENT_ICON];
          return (
            <motion.button
              key={e.id}
              className="event-chip"
              style={{ "--event": e.color || EVENT_COLOR } as CSSProperties}
              aria-label={`${e.time} ${e.title}`}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => agenda.open(e)}
            >
              <Icon size={13} />
              <span>
                <b>{e.time}</b> {e.title}
              </span>
            </motion.button>
          );
        })}
      {agenda.appointments
        .filter(
          (a) =>
            a.date === date && !["Ditolak", "Dibatalkan"].includes(a.status),
        )
        .map((a) => (
          <div className="calendar-appointment" key={a.id}>
            {a.time} · {a.title}
            <small>{tv(a.status)}</small>
          </div>
        ))}
    </td>
  );
}
const monthStart = (d: Date, step = 0) =>
  new Date(d.getFullYear(), d.getMonth() + step, 1);
export default function Calendar({
  appointments,
  staff,
  demo,
}: {
  appointments: Appointment[];
  staff: boolean;
  demo: boolean;
}) {
  const { tr, te, tl, locale } = usePreferences();
  const [month, setMonth] = useState(() => monthStart(fromIso(today()))),
    // Arah geser animasi saat bulan berganti.
    [direction, setDirection] = useState(1),
    [events, setEvents] = useState<Event[]>([]),
    // "new" untuk event baru, atau event yang sedang diubah.
    [form, setForm] = useState<Event | "new" | null>(null),
    [day, setDay] = useState(""),
    [selected, setSelected] = useState<Event | null>(null),
    [loadFailed, setLoadFailed] = useState(false),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    loadEvents(demo)
      .then((list) => setEvents(list.sort(byTime)))
      .catch(() => setLoadFailed(true));
  }, [demo]);
  const shown = events.map(tl);
  const draft = form === "new" ? null : form;
  function show(next: Date) {
    setDirection(next < month ? -1 : 1);
    setMonth(monthStart(next));
  }
  function create(date = "") {
    setDay(date);
    setForm("new");
  }
  function save(list: Event[]) {
    setEvents(list.sort(byTime));
    if (demo) localStorage.setItem("smmc-events", JSON.stringify(list));
  }
  async function submit(data: EventData) {
    setBusy(true);
    try {
      const moved = data.date !== draft?.date || data.time !== draft?.time;
      if (moved && eventStart(data) <= Date.now())
        throw Error(tr("Pilih jadwal mendatang.", "Choose a future time."));
      if (draft) {
        if (!demo) await api("PUT", "/events/" + draft.id, data);
        save(events.map((x) => (x.id === draft.id ? { ...x, ...data } : x)));
        toast.success(tr("Event diperbarui.", "Event updated."));
      } else {
        const event: Event = demo
          ? { ...data, id: crypto.randomUUID() }
          : await api("POST", "/events", data);
        save([...events, event]);
        toast.success(tr("Event berhasil diterbitkan.", "Event published."));
      }
      setForm(null);
    } catch (e) {
      toast.error(te((e as Error).message));
    } finally {
      setBusy(false);
    }
  }
  async function remove(id: string) {
    try {
      if (!demo) await api("DELETE", "/events/" + id);
      save(events.filter((e) => e.id !== id));
      setSelected(null);
      toast.success(tr("Event dihapus.", "Event deleted."));
    } catch (e) {
      toast.error(te((e as Error).message));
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
        <h2 aria-live="polite">
          {month.toLocaleDateString(locale, {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <div className="inline-actions">
          <button
            aria-label={tr("Bulan sebelumnya", "Previous month")}
            onClick={() => show(monthStart(month, -1))}
          >
            <ChevronLeft />
          </button>
          <button onClick={() => show(fromIso(today()))}>
            {tr("Hari ini", "Today")}
          </button>
          <button
            aria-label={tr("Bulan berikutnya", "Next month")}
            onClick={() => show(monthStart(month, 1))}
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
      <Agenda
        value={{ events: shown, appointments, staff, open: setSelected, create }}
      >
        <div className="calendar">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={iso(month)}
              custom={direction}
              variants={{
                enter: (d: number) => ({ opacity: 0, x: 40 * d }),
                center: { opacity: 1, x: 0 },
                exit: (d: number) => ({ opacity: 0, x: -40 * d }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.16 }}
            >
              <MonthCalendar
                month={month}
                today={fromIso(today())}
                hideNavigation
                components={{ Day: DayCell }}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </Agenda>
      <p className="footnote">
        {tr(
          "Jadwal dalam WIB. Event diterbitkan oleh Diklat.",
          "Times are in WIB. Events are published by Diklat.",
        )}
      </p>
      <EventDialog
        event={selected && tl(selected)}
        events={shown}
        staff={staff}
        onSelect={setSelected}
        onEdit={(event) => {
          setSelected(null);
          // Form selalu berisi teks asli, bukan terjemahannya.
          setForm(events.find((e) => e.id === event.id) || null);
        }}
        onDelete={remove}
      />
      <Dialog
        title={
          draft
            ? tr("Ubah event", "Edit event")
            : tr("Buat event", "Create event")
        }
        open={!!form}
        onOpenChange={(v) => !v && setForm(null)}
      >
        <EventForm draft={draft} day={day} busy={busy} onSave={submit} />
      </Dialog>
    </>
  );
}
