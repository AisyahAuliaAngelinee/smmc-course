"use client";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Select } from "./ui/select";
import type { Course } from "@/lib/courses";
import { icons, type IconName } from "@/lib/icons";
import { usePreferences } from "@/lib/preferences";
export type CourseData = Omit<Course, "id">;
const COLORS = [
  ["mint", { id: "Hijau", en: "Green" }],
  ["blue", { id: "Biru", en: "Blue" }],
  ["peach", { id: "Oranye", en: "Orange" }],
  ["lavender", { id: "Ungu", en: "Purple" }],
] as const;
const ICONS: [IconName, { id: string; en: string }][] = [
  ["book", { id: "Buku", en: "Book" }],
  ["stethoscope", { id: "Stetoskop", en: "Stethoscope" }],
  ["heart", { id: "Detak jantung", en: "Heartbeat" }],
  ["clipboard", { id: "Papan klip", en: "Clipboard" }],
  ["brain", { id: "Otak", en: "Brain" }],
  ["card", { id: "Kartu identitas", en: "ID card" }],
  ["shirt", { id: "Seragam", en: "Uniform" }],
  ["news", { id: "Berita", en: "News" }],
  ["price", { id: "Tagihan", en: "Receipt" }],
  ["organization", { id: "Struktur", en: "Structure" }],
];
export default function CourseForm({
  draft,
  busy,
  onSave,
}: {
  // Diisi saat mengubah course yang sudah ada.
  draft?: Course;
  busy: boolean;
  onSave: (data: CourseData) => void;
}) {
  const { tr, tx } = usePreferences();
  const [icon, setIcon] = useState((draft?.icon || "book") as IconName),
    [color, setColor] = useState(draft?.color || "mint");
  const Icon = icons[icon];
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSave(Object.fromEntries(new FormData(e.currentTarget)) as CourseData);
  }
  return (
    <form onSubmit={submit}>
      <p className="modal-intro">
        {tr(
          "Course langsung terlihat oleh semua pengunjung. Teksnya tampil sama dalam bahasa Indonesia dan Inggris.",
          "Courses are visible to every visitor immediately. The text is shown as is in both Indonesian and English.",
        )}
      </p>
      <label>
        {tr("Nama course", "Course name")}
        <input
          name="title"
          defaultValue={draft?.title}
          required
          minLength={2}
          maxLength={60}
        />
      </label>
      <label>
        {tr("Deskripsi (opsional)", "Description (optional)")}
        <textarea
          name="desc"
          defaultValue={draft?.desc}
          maxLength={300}
          rows={3}
        />
      </label>
      <div className="form-grid">
        <label>
          {tr("Kelompok", "Group")}
          <Select
            name="group"
            defaultValue={draft?.group}
            options={[
              { value: "levels", label: tr("Jenjang karier", "Career levels") },
              {
                value: "topics",
                label: tr("Pengetahuan rumah sakit", "Hospital knowledge"),
              },
            ]}
          />
        </label>
        <label>
          {tr("Label kategori", "Category label")}
          <input
            name="category"
            defaultValue={draft?.category}
            required
            minLength={2}
            maxLength={40}
            placeholder={tr("Contoh: Fondasi medis", "Example: Foundations")}
          />
        </label>
      </div>
      <fieldset className="picker">
        <legend>{tr("Pilih ikon", "Choose an icon")}</legend>
        {ICONS.map(([key, name]) => {
          const Option = icons[key];
          return (
            <label key={key}>
              <input
                type="radio"
                name="icon"
                value={key}
                checked={icon === key}
                onChange={() => setIcon(key)}
              />
              <span className={"picker-preview " + (icon === key ? color : "")}>
                <Option size={26} strokeWidth={1.5} />
              </span>
              {tx(name)}
            </label>
          );
        })}
      </fieldset>
      <fieldset className="picker colors">
        <legend>{tr("Pilih warna", "Choose a colour")}</legend>
        {COLORS.map(([key, name]) => (
          <label key={key}>
            <input
              type="radio"
              name="color"
              value={key}
              checked={color === key}
              onChange={() => setColor(key)}
            />
            <span className={"picker-preview " + key}>
              <Icon size={26} strokeWidth={1.5} />
            </span>
            {tx(name)}
          </label>
        ))}
      </fieldset>
      <button className="button" disabled={busy}>
        {busy
          ? tr("Menyimpan…", "Saving…")
          : draft
            ? tr("Simpan perubahan", "Save changes")
            : tr("Terbitkan course", "Publish course")}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}
