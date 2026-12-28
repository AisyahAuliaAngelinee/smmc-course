"use client";
import { ArrowRight } from "lucide-react";
import type { Course } from "@/lib/courses";
import { usePreferences } from "@/lib/preferences";
export type CourseData = Omit<Course, "id">;
const COLORS = [
  ["mint", { id: "Hijau", en: "Green" }],
  ["blue", { id: "Biru", en: "Blue" }],
  ["peach", { id: "Oranye", en: "Orange" }],
  ["lavender", { id: "Ungu", en: "Purple" }],
] as const;
// Kuncinya sama dengan `icons` di components/portal.tsx.
const ICONS = [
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
] as const;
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
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { lessons, duration, ...f } = Object.fromEntries(
      new FormData(e.currentTarget),
    ) as Record<string, string>;
    onSave({
      ...f,
      ...(lessons ? { lessons: Number(lessons) } : {}),
      ...(duration.trim() ? { duration: duration.trim() } : {}),
    } as CourseData);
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
        {tr("Deskripsi", "Description")}
        <textarea
          name="desc"
          defaultValue={draft?.desc}
          required
          minLength={3}
          maxLength={300}
          rows={3}
        />
      </label>
      <div className="form-grid">
        <label>
          {tr("Kelompok", "Group")}
          <select name="group" defaultValue={draft?.group}>
            <option value="levels">
              {tr("Jenjang karier", "Career levels")}
            </option>
            <option value="topics">
              {tr("Pengetahuan rumah sakit", "Hospital knowledge")}
            </option>
          </select>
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
        <label>
          {tr("Ikon", "Icon")}
          <select name="icon" defaultValue={draft?.icon}>
            {ICONS.map(([key, name]) => (
              <option key={key} value={key}>
                {tx(name)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {tr("Warna", "Colour")}
          <select name="color" defaultValue={draft?.color}>
            {COLORS.map(([key, name]) => (
              <option key={key} value={key}>
                {tx(name)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {tr("Rencana jumlah materi (opsional)", "Planned lessons (optional)")}
          <input
            name="lessons"
            type="number"
            min={1}
            max={200}
            defaultValue={draft?.lessons}
          />
        </label>
        <label>
          {tr("Estimasi durasi (opsional)", "Estimated duration (optional)")}
          <input
            name="duration"
            defaultValue={draft?.duration}
            maxLength={40}
            placeholder={tr("Contoh: 2 jam 40 menit", "Example: 2 h 40 min")}
          />
        </label>
      </div>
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
