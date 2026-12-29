"use client";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import EnglishFields, { useEnglish, type EnglishField } from "./english-fields";
import IconPicker from "./icon-picker";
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
export default function CourseForm({
  draft,
  translated,
  busy,
  onSave,
}: {
  // Diisi saat mengubah course yang sudah ada.
  draft?: Course;
  // Course yang sama dalam bahasa Inggris.
  translated?: Course;
  busy: boolean;
  onSave: (data: CourseData) => void;
}) {
  const { tr, tx } = usePreferences();
  const english = useEnglish();
  const [icon, setIcon] = useState((draft?.icon || "book") as IconName),
    [color, setColor] = useState(draft?.color || "mint");
  const Icon = icons[icon];
  const fields: EnglishField[] = [
    {
      name: "title",
      label: tr("Nama course", "Course name"),
      limit: 120,
      text: draft?.title,
      en: translated?.title,
    },
    {
      name: "category",
      label: tr("Label kategori", "Category label"),
      limit: 80,
      text: draft?.category,
      en: translated?.category,
    },
    {
      name: "desc",
      label: tr("Deskripsi", "Description"),
      limit: 600,
      multiline: true,
      text: draft?.desc,
      en: translated?.desc,
    },
  ];
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSave((await english.read(e.currentTarget, fields)) as CourseData);
  }
  return (
    <form onSubmit={submit}>
      <p className="modal-intro">
        {tr(
          "Course langsung terlihat oleh semua pengunjung. Tulis dalam bahasa Indonesia; versi Inggrisnya tampil saat bahasa diganti.",
          "Courses are visible to every visitor immediately. Write in Indonesian; the English version is shown when the language is switched.",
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
      <IconPicker value={icon} onChange={setIcon} colorClass={color} />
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
      <EnglishFields english={english} fields={fields} />
      <button className="button" disabled={busy || english.translating}>
        {english.translating
          ? tr("Menerjemahkan…", "Translating…")
          : busy
          ? tr("Menyimpan…", "Saving…")
          : draft
            ? tr("Simpan perubahan", "Save changes")
            : tr("Terbitkan course", "Publish course")}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}
