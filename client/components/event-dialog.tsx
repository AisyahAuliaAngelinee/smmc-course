"use client";
import {
  CalendarDays,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pencil,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState, type CSSProperties } from "react";
import { ConfirmDialog } from "./ui/confirm-dialog";
import { Dialog } from "./ui/dialog";
import { fromIso } from "@/lib/dates";
import { EVENT_COLOR, EVENT_ICON, eventStart, type Event } from "@/lib/events";
import { icons } from "@/lib/icons";
import { usePreferences } from "@/lib/preferences";
const MINUTE = 60000;
// Event tidak memiliki waktu selesai, jadi Google Calendar diberi durasi satu jam.
function googleCalendar(e: Event) {
  const stamp = (ms: number) =>
    new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const start = eventStart(e);
  return (
    "https://calendar.google.com/calendar/render?" +
    new URLSearchParams({
      action: "TEMPLATE",
      text: e.title,
      dates: `${stamp(start)}/${stamp(start + 60 * MINUTE)}`,
      details: e.desc || "",
    })
  );
}
export default function EventDialog({
  event,
  events,
  staff,
  onSelect,
  onEdit,
  onDelete,
}: {
  event: Event | null;
  // Berurutan menurut waktu, untuk berpindah antar-event.
  events: Event[];
  staff: boolean;
  onSelect: (event: Event | null) => void;
  onEdit: (event: Event) => void;
  onDelete: (id: string) => Promise<void>;
}) {
  const { tr, locale } = usePreferences();
  const [now, setNow] = useState(() => Date.now()),
    [confirming, setConfirming] = useState(false);
  // Hitung mundur diperbarui selama popup terbuka.
  useEffect(() => {
    if (!event) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), MINUTE / 2);
    return () => clearInterval(timer);
  }, [event]);
  if (!event) return null;
  const Icon = icons[event.icon || EVENT_ICON] || icons[EVENT_ICON];
  const minutes = Math.ceil((eventStart(event) - now) / MINUTE);
  const past = minutes <= 0;
  const parts = [
    [Math.floor(minutes / 1440), tr("hari", "days")],
    [Math.floor(minutes / 60) % 24, tr("jam", "hours")],
    [minutes % 60, tr("menit", "minutes")],
  ] as const;
  const index = events.findIndex((e) => e.id === event.id);
  const previous = events[index - 1],
    next = events[index + 1];
  return (
    <Dialog
      title={event.title}
      open
      onOpenChange={(v) => !v && onSelect(null)}
      banner={
        <div
          className="event-banner"
          style={{ "--event": event.color || EVENT_COLOR } as CSSProperties}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.16 }}
            >
              <motion.span
                className="event-banner-icon"
                initial={{ scale: 0.6, rotate: -12 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 16 }}
              >
                <Icon size={30} strokeWidth={1.6} />
              </motion.span>
              <strong aria-hidden="true">{event.title}</strong>
            </motion.div>
          </AnimatePresence>
        </div>
      }
    >
      <div className="event-facts">
        <span>
          <CalendarDays size={17} />
          {fromIso(event.date).toLocaleDateString(locale, {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </span>
        <span>
          <Clock size={17} /> {event.time} WIB
        </span>
      </div>
      {past ? (
        <p className="event-past">
          {tr(
            "Event ini sudah dimulai atau selesai.",
            "This event has started or ended.",
          )}
        </p>
      ) : (
        <div
          className="countdown"
          role="timer"
          aria-label={tr("Dimulai dalam", "Starts in")}
        >
          {parts.map(([value, unit]) => (
            <div key={unit}>
              <motion.b
                key={value}
                initial={{ y: -8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
              >
                {value}
              </motion.b>
              <small>{unit}</small>
            </div>
          ))}
        </div>
      )}
      {event.desc && <p className="material-content">{event.desc}</p>}
      <div className="event-actions">
        {!past && (
          <a
            className="button"
            href={googleCalendar(event)}
            target="_blank"
            rel="noreferrer"
          >
            <CalendarPlus size={16} />
            {tr("Simpan ke Google Calendar", "Add to Google Calendar")}
          </a>
        )}
        {staff && (
          <>
            <button className="button secondary" onClick={() => onEdit(event)}>
              <Pencil size={15} /> {tr("Ubah", "Edit")}
            </button>
            <button
              className="button secondary event-delete"
              onClick={() => setConfirming(true)}
            >
              <Trash2 size={15} /> {tr("Hapus", "Delete")}
            </button>
          </>
        )}
      </div>
      {events.length > 1 && (
        <nav
          className="event-steps"
          aria-label={tr("Event lain", "Other events")}
        >
          <button disabled={!previous} onClick={() => onSelect(previous)}>
            <ChevronLeft size={16} />
            <span>{previous?.title || tr("Event pertama", "First event")}</span>
          </button>
          <button disabled={!next} onClick={() => onSelect(next)}>
            <span>{next?.title || tr("Event terakhir", "Last event")}</span>
            <ChevronRight size={16} />
          </button>
        </nav>
      )}
      <ConfirmDialog
        title={`${tr("Hapus", "Delete")} ${event.title}?`}
        description={tr("Tindakan ini permanen.", "This is permanent.")}
        open={confirming}
        onOpenChange={setConfirming}
        onConfirm={() => onDelete(event.id)}
      />
    </Dialog>
  );
}
