"use client";
import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ColorPicker from "./color-picker";
import EnglishFields, { useEnglish, type EnglishField } from "./english-fields";
import IconPicker from "./icon-picker";
import { DatePicker, TimePicker } from "./ui/date-time";
import { EVENT_COLOR, EVENT_ICON, type Event } from "@/lib/events";
import { usePreferences } from "@/lib/preferences";
export type EventData = Omit<Event, "id">;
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
  const { tr } = usePreferences();
  const english = useEnglish();
  const [icon, setIcon] = useState(draft?.icon || EVENT_ICON),
    [color, setColor] = useState(draft?.color || EVENT_COLOR);
  const fields: EnglishField[] = [
    {
      name: "title",
      label: tr("Judul event", "Event title"),
      limit: 240,
      text: draft?.title,
      en: draft?.en?.title,
    },
    {
      name: "desc",
      label: tr("Deskripsi", "Description"),
      limit: 4000,
      multiline: true,
      text: draft ? draft.desc || "" : undefined,
      en: draft?.en?.desc,
    },
  ];
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!new FormData(form).get("date")) {
      toast.error(tr("Pilih tanggal event.", "Pick a date for the event."));
      return;
    }
    const { title, desc, date, hour, minute, en } = (await english.read(
      form,
      fields,
    )) as Record<string, string> & { en: EventData["en"] };
    onSave({ title, desc, icon, color, date, time: `${hour}:${minute}`, en });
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
      <ColorPicker value={color} onChange={setColor} icon={icon} />
      <EnglishFields english={english} fields={fields} />
      <button className="button" disabled={busy || english.translating}>
        {english.translating
          ? tr("Menerjemahkan…", "Translating…")
          : busy
          ? tr("Menyimpan…", "Saving…")
          : draft
            ? tr("Simpan perubahan", "Save changes")
            : tr("Terbitkan event", "Publish event")}
        <CalendarDays size={16} />
      </button>
    </form>
  );
}
