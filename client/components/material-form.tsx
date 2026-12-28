"use client";
import { useState } from "react";
import { ArrowRight, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import type { Course } from "@/lib/courses";
import {
  type MaterialFile,
  type MaterialStep,
  type Section,
} from "@/lib/content";
import { sharedCourses, type Module } from "@/lib/modules";
import FileInput from "./file-input";
import ImageInput from "./image-input";
import { Select } from "./ui/select";
import { usePreferences } from "@/lib/preferences";
const MAX_SECTIONS = 4,
  MAX_STEPS = 30;
// Tab dan langkah yang dilipat hanya menyembunyikan isinya di form ini.
type DraftStep = MaterialStep & { closed?: boolean };
type DraftSection = Omit<Section, "steps"> & {
  steps: DraftStep[];
  closed?: boolean;
};
const emptyStep = (): DraftStep => ({ title: "", text: "" });
const emptySection = (): DraftSection => ({ label: "", steps: [emptyStep()] });
export type MaterialData = {
  courseId: string;
  title: string;
  content: string;
  link?: string;
  sections?: Section[];
  files?: MaterialFile[];
};
export default function MaterialForm({
  courses,
  courseId,
  draft,
  busy,
  onSave,
}: {
  courses: Course[];
  courseId: string;
  // Diisi saat mengubah modul yang sudah ada.
  draft?: Module;
  busy: boolean;
  onSave: (data: MaterialData) => void;
}) {
  const { tr } = usePreferences();
  const [sections, setSections] = useState<DraftSection[]>(
    // Hanya tab pertama yang terbuka agar form panjang mudah dibaca.
    (draft?.sections || []).map((s, i) => ({ ...s, closed: i > 0 })),
  );
  const [files, setFiles] = useState<MaterialFile[]>(draft?.files || []);
  // Selama mengunggah, urutan langkah dikunci agar gambar tidak masuk ke langkah lain.
  const [uploads, setUploads] = useState(0);
  const uploading = uploads > 0;
  const shared = draft ? sharedCourses(draft, courses) : [];
  const updateSection = (index: number, change: Partial<DraftSection>) =>
    setSections((all) =>
      all.map((s, i) => (i === index ? { ...s, ...change } : s)),
    );
  function updateStep(s: number, index: number, change: Partial<DraftStep>) {
    // Memakai isi terbaru karena unggahan bisa selesai setelah teks lain diketik.
    setSections((all) =>
      all.map((section, n) =>
        n === s
          ? {
              ...section,
              steps: section.steps.map((x, i) =>
                i === index ? { ...x, ...change } : x,
              ),
            }
          : section,
      ),
    );
  }
  function removeStep(s: number, index: number) {
    const steps = sections[s].steps.filter((_, i) => i !== index);
    if (steps.length) updateSection(s, { steps });
    else setSections(sections.filter((_, i) => i !== s));
  }
  function moveUp(s: number, index: number) {
    const steps = [...sections[s].steps];
    [steps[index - 1], steps[index]] = [steps[index], steps[index - 1]];
    updateSection(s, { steps });
  }
  // Browser tidak bisa menyorot isian wajib yang tersembunyi, jadi tab dan langkahnya dibuka dulu.
  function reveal(e: React.FormEvent<HTMLFormElement>) {
    const field = e.target as HTMLInputElement;
    const s = Number(
        field.closest<HTMLElement>("[data-section]")?.dataset.section ?? -1,
      ),
      i = Number(field.closest<HTMLElement>("[data-step]")?.dataset.step ?? -1);
    if (!sections[s]?.closed && !sections[s]?.steps[i]?.closed) return;
    e.preventDefault();
    updateSection(s, { closed: false });
    updateStep(s, i, { closed: false });
    setTimeout(() => field.reportValidity());
  }
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<
      string,
      string
    >;
    onSave({
      courseId: draft?.builtin ? draft.courseId : f.courseId,
      title: f.title,
      content: f.content,
      ...(f.link ? { link: f.link } : {}),
      ...(sections.length
        ? {
            sections: sections.map((s) => ({
              label: s.label,
              steps: s.steps.map(({ title, text, image }) => ({
                title,
                text,
                ...(image?.trim() ? { image: image.trim() } : {}),
              })),
            })),
          }
        : {}),
      ...(files.length ? { files } : {}),
    });
  }
  return (
    <form
      onSubmit={submit}
      onInvalidCapture={reveal}
      // File yang meleset dari kotak unggah tidak boleh membuka halaman lain.
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => e.preventDefault()}
    >
      <p className="modal-intro">
        {tr(
          "Materi yang diterbitkan dapat langsung dibaca oleh semua pengunjung.",
          "Published material can be read by every visitor immediately.",
        )}
        {draft?.builtin &&
          " " +
            tr(
              "Teks yang disimpan tampil sama dalam bahasa Indonesia dan Inggris.",
              "The saved text is shown as is in both Indonesian and English.",
            )}
      </p>
      {shared.length > 1 && (
        <div className="info-box">
          {tr("Dipakai bersama di: ", "Shared by: ")}
          {shared.map((c) => c.title).join(", ")}
        </div>
      )}
      {!draft?.builtin && (
        <label>
          Course
          <Select
            name="courseId"
            defaultValue={draft?.courseId || courseId}
            options={courses.map((c) => ({ value: c.id, label: c.title }))}
          />
        </label>
      )}
      <label>
        {tr("Judul materi", "Material title")}
        <input
          name="title"
          defaultValue={draft?.title}
          required
          minLength={3}
          maxLength={120}
        />
      </label>
      <label>
        {tr("Isi materi (opsional)", "Material content (optional)")}
        <textarea
          name="content"
          defaultValue={draft?.content}
          maxLength={20000}
          rows={6}
        />
      </label>
      <label>
        {tr("Tautan lampiran (opsional)", "Attachment link (optional)")}
        <input
          name="link"
          defaultValue={draft?.link}
          type="url"
          pattern="https?://.+"
          maxLength={500}
          placeholder="https://"
        />
      </label>
      {sections.map((section, s) => (
        <fieldset className="section-editor" key={s} data-section={s}>
          <legend>
            <button
              type="button"
              className="section-toggle"
              aria-expanded={!section.closed}
              onClick={() => updateSection(s, { closed: !section.closed })}
            >
              <ChevronDown size={15} />
              {sections.length > 1
                ? `Tab ${s + 1}${section.label ? ": " + section.label : ""}`
                : tr("Langkah-langkah", "Steps")}
              <small>
                {section.steps.length} {tr("langkah", "steps")}
              </small>
            </button>
          </legend>
          <div hidden={section.closed}>
            {sections.length > 1 && (
              <label>
                {tr("Nama tab", "Tab name")}
                <input
                  value={section.label}
                  onChange={(e) => updateSection(s, { label: e.target.value })}
                  required
                  maxLength={60}
                />
              </label>
            )}
            {section.steps.map((step, i) => (
              <div className="step-editor" key={i} data-step={i}>
                <div className="step-editor-head">
                  <button
                    type="button"
                    className="section-toggle"
                    aria-expanded={!step.closed}
                    onClick={() => updateStep(s, i, { closed: !step.closed })}
                  >
                    <ChevronDown size={15} />
                    <span>
                      {tr("Langkah", "Step")} {i + 1}
                      {step.closed && step.title && ": " + step.title}
                    </span>
                  </button>
                  <div className="inline-actions">
                    {i > 0 && (
                      <button
                        type="button"
                        disabled={uploading}
                        aria-label={`${tr("Naikkan langkah", "Move up step")} ${i + 1}`}
                        onClick={() => moveUp(s, i)}
                      >
                        <ArrowUp size={13} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="danger"
                      disabled={uploading}
                      aria-label={`${tr("Hapus langkah", "Delete step")} ${i + 1}`}
                      onClick={() => removeStep(s, i)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div hidden={step.closed}>
                  <label>
                    {tr("Judul langkah", "Step title")}
                    <input
                      value={step.title}
                      onChange={(e) =>
                        updateStep(s, i, { title: e.target.value })
                      }
                      required
                      maxLength={120}
                    />
                  </label>
                  <label>
                    {tr("Penjelasan", "Explanation")}
                    <textarea
                      value={step.text}
                      onChange={(e) =>
                        updateStep(s, i, { text: e.target.value })
                      }
                      maxLength={2000}
                      rows={2}
                    />
                  </label>
                  <ImageInput
                    label={`${i + 1}`}
                    value={step.image || ""}
                    onChange={(image) => updateStep(s, i, { image })}
                    onUploading={(active) =>
                      setUploads((n) => n + (active ? 1 : -1))
                    }
                  />
                </div>
              </div>
            ))}
            <div className="inline-actions">
              {section.steps.length < MAX_STEPS && (
                <button
                  type="button"
                  onClick={() =>
                    updateSection(s, { steps: [...section.steps, emptyStep()] })
                  }
                >
                  <Plus size={13} /> {tr("Tambah langkah", "Add step")}
                </button>
              )}
              {sections.length > 1 && (
                <button
                  type="button"
                  className="danger"
                  disabled={uploading}
                  onClick={() =>
                    setSections(sections.filter((_, i) => i !== s))
                  }
                >
                  <Trash2 size={13} /> {tr("Hapus tab", "Delete tab")}
                </button>
              )}
            </div>
          </div>
        </fieldset>
      ))}
      {sections.length < MAX_SECTIONS && (
        <div className="inline-actions section-add">
          <button
            type="button"
            onClick={() => setSections([...sections, emptySection()])}
          >
            <Plus size={13} />{" "}
            {sections.length
              ? tr("Tambah tab", "Add tab")
              : tr("Tambah langkah-langkah", "Add steps")}
          </button>
        </div>
      )}
      <FileInput
        files={files}
        onAdd={(file) => setFiles((all) => [...all, file])}
        onRemove={(url) => setFiles((all) => all.filter((f) => f.url !== url))}
        onUploading={(active) => setUploads((n) => n + (active ? 1 : -1))}
      />
      <button className="button" disabled={busy || uploading}>
        {busy
          ? tr("Menyimpan…", "Saving…")
          : uploading
            ? tr("Menunggu unggahan…", "Waiting for uploads…")
            : draft
              ? tr("Simpan perubahan", "Save changes")
              : tr("Terbitkan materi", "Publish material")}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}
