"use client";
import { CalendarDays } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { toast } from "sonner";
import IconPicker from "./icon-picker";
import { DatePicker, TimePicker } from "./ui/date-time";
import { EVENT_COLOR, EVENT_ICON, type Event } from "@/lib/events";
import { icons } from "@/lib/icons";
import { usePreferences } from "@/lib/preferences";
export type EventData = Omit<Event, "id">;
const COLORS = [
  [EVENT_COLOR, { id: "Hijau", en: "Green" }],
  ["#2f6fb0", { id: "Biru", en: "Blue" }],
  ["#c9762f", { id: "Oranye", en: "Orange" }],
  ["#7a5bb5", { id: "Ungu", en: "Purple" }],
  ["#c2414d", { id: "Merah", en: "Red" }],
] as const;
const tint = (color: string) => ({ "--event": color }) as CSSProperties;
export default function EventForm({
  draft,
  day,
  busy,
  onSave,
}: {
  // Diisi saat mengubah event yang sudah ada.
  draft: Event | null;
  // Tanggal awal saat event dibuat dari kotak tanggal.
  day: string;
  busy: boolean;
  onSave: (data: EventData) => void;
}) {
  const { tr, tx } = usePreferences();
  const [icon, setIcon] = useState(draft?.icon || EVENT_ICON),
    [color, setColor] = useState(draft?.color || EVENT_COLOR);
  const Icon = icons[icon];
  const custom = !COLORS.some(([hex]) => hex === color);
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { title, desc, date, hour, minute } = Object.fromEntries(
      new FormData(e.currentTarget),
    ) as Record<string, string>;
    if (!date) {
      toast.error(tr("Pilih tanggal event.", "Pick a date for the event."));
      return;
    }
    onSave({ title, desc, icon, color, date, time: `${hour}:${minute}` });
  }
  return (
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
      <label>
        {tr("Deskripsi (opsional)", "Description (optional)")}
        <textarea
          name="desc"
          defaultValue={draft?.desc}
          maxLength={2000}
          rows={3}
        />
      </label>
      <div className="form-grid">
        <DatePicker
          name="date"
          label={tr("Tanggal", "Date")}
          defaultValue={draft?.date ?? day}
        />
        <TimePicker
          label={tr("Waktu (WIB)", "Time (WIB)")}
          defaultValue={draft?.time}
        />
      </div>
      <IconPicker value={icon} onChange={setIcon} color={color} />
      <fieldset className="picker">
        <legend>{tr("Pilih warna", "Choose a colour")}</legend>
        {COLORS.map(([hex, name]) => (
          <label key={hex}>
            <input
              type="radio"
              name="color"
              checked={color === hex}
              onChange={() => setColor(hex)}
            />
            <span className="picker-preview tinted" style={tint(hex)}>
              <Icon size={26} strokeWidth={1.5} />
            </span>
            {tx(name)}
          </label>
        ))}
        <label className={custom ? "chosen" : undefined}>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
          <span
            className={"picker-preview " + (custom ? "tinted" : "rainbow")}
            style={custom ? tint(color) : undefined}
          >
            <Icon size={26} strokeWidth={1.5} />
          </span>
          {tr("Warna lain", "Custom")}
        </label>
      </fieldset>
      <button className="button" disabled={busy}>
        {busy
          ? tr("Menyimpan…", "Saving…")
          : draft
            ? tr("Simpan perubahan", "Save changes")
            : tr("Terbitkan event", "Publish event")}
        <CalendarDays size={16} />
      </button>
    </form>
  );
}
