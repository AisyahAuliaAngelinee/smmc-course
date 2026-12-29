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
import ColorPicker from "./color-picker";
import EnglishFields, {
  englishText,
  useEnglish,
  type EnglishField,
} from "./english-fields";
import FileInput from "./file-input";
import IconPicker from "./icon-picker";
import ImageInput from "./image-input";
import { Select } from "./ui/select";
import type { IconName } from "@/lib/icons";
import { usePreferences } from "@/lib/preferences";
import { ownEnglish } from "@/lib/translate";
const MAX_SECTIONS = 4,
  MAX_STEPS = 30,
  MAX_IMAGES = 10;
// Tab dan langkah yang dilipat hanya menyembunyikan isinya di form ini.
type StepText = { title: string; text: string };
type DraftStep = MaterialStep & {
  closed?: boolean;
  en: StepText;
  // Isi tersimpan, untuk mengenali terjemahan yang sudah usang.
  was?: StepText & { en: StepText };
};
type DraftSection = Omit<Section, "steps"> & {
  steps: DraftStep[];
  closed?: boolean;
  en: string;
  was?: { text: string; en: string };
};
const emptyStep = (): DraftStep => ({
  title: "",
  text: "",
  en: { title: "", text: "" },
});
const emptySection = (): DraftSection => ({
  label: "",
  en: "",
  steps: [emptyStep()],
});
// Langkah tersimpan dipasangkan dengan terjemahannya agar tetap cocok saat urutannya diubah.
const toDraft = (sections: Section[], translated?: Section[]) =>
  sections.map((s, n): DraftSection => {
    const other = translated?.[n],
      en = ownEnglish(s.label, other?.label);
    return {
      ...s,
      // Hanya tab pertama yang terbuka agar form panjang mudah dibaca.
      closed: n > 0,
      en,
      was: { text: s.label, en },
      steps: s.steps.map((step, i) => {
        const pair = other?.steps[i],
          en = {
            title: ownEnglish(step.title, pair?.title),
            text: ownEnglish(step.text, pair?.text),
          };
        return { ...step, en, was: { title: step.title, text: step.text, en } };
      }),
    };
  });
export type MaterialData = {
  courseId: string;
  title: string;
  content: string;
  link?: string;
  sections?: Section[];
  files?: MaterialFile[];
  images?: string[];
  icon?: IconName;
  color?: string;
  en?: { title: string; content: string; sections?: Section[] };
};
type DraftImage = { id: string; url: string };
const newId = () => crypto.randomUUID();
const withBlank = (images: DraftImage[]) => {
  const filled = images.filter((x) => x.url.trim());
  const last = images.at(-1);
  if (filled.length >= MAX_IMAGES) return filled;
  // Kotak kosong yang sama dipertahankan karena mungkin sedang mengunggah.
  return [
    ...filled,
    last && !last.url.trim() ? last : { id: newId(), url: "" },
  ];
};
export default function MaterialForm({
  courses,
  courseId,
  draft,
  translated,
  busy,
  onSave,
}: {
  courses: Course[];
  courseId: string;
  // Diisi saat mengubah modul yang sudah ada.
  draft?: Module;
  // Modul yang sama dalam bahasa Inggris.
  translated?: Module;
  busy: boolean;
  onSave: (data: MaterialData) => void;
}) {
  const { tr } = usePreferences();
  const english = useEnglish();
  const [sections, setSections] = useState<DraftSection[]>(() =>
    toDraft(draft?.sections || [], translated?.sections),
  );
  // Selalu ada satu kotak kosong di akhir untuk gambar berikutnya.
  const [images, setImages] = useState(() =>
    withBlank((draft?.images || []).map((url) => ({ id: newId(), url }))),
  );
  const [icon, setIcon] = useState(
      (draft?.icon || draft?.guide?.icon || "book") as IconName,
    ),
    // Kosong berarti mengikuti warna course.
    [color, setColor] = useState(draft?.color || "");
  const courseColor =
    courses.find((c) => c.id === (draft?.courseId || courseId))?.color ||
    "mint";
  const fields: EnglishField[] = [
    {
      name: "title",
      label: tr("Judul materi", "Material title"),
      limit: 240,
      text: draft?.title,
      en: translated?.title,
    },
    {
      name: "content",
      label: tr("Isi materi", "Material content"),
      limit: 40000,
      multiline: true,
      text: draft?.content,
      en: translated?.content,
    },
  ];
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
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<
      string,
      string
    >;
    // Urutannya harus sama dengan saat hasilnya dibaca kembali di bawah.
    const texts = await english.fill([
      ...fields.map((field) => englishText(f, field)),
      ...sections.flatMap((s) => [
        { text: s.label, en: s.en, limit: 120, was: s.was },
        ...s.steps.flatMap(({ title, text, en, was }) => [
          {
            text: title,
            en: en.title,
            limit: 240,
            was: was && { text: was.title, en: was.en.title },
          },
          {
            text,
            en: en.text,
            limit: 4000,
            was: was && { text: was.text, en: was.en.text },
          },
        ]),
      ]),
    ]);
    let n = 0;
    const next = () => texts[n++];
    const build = (pick: (text: string) => string) => ({
      title: pick(f.title),
      content: pick(f.content),
      ...(sections.length
        ? {
            sections: sections.map((s) => ({
              label: pick(s.label),
              steps: s.steps.map(({ title, text, image }) => ({
                title: pick(title),
                text: pick(text),
                ...(image?.trim() ? { image: image.trim() } : {}),
              })),
            })),
          }
        : {}),
    });
    const original = build((text) => text.trim()),
      en = build(next);
    const urls = [...new Set(images.map((x) => x.url.trim()).filter(Boolean))];
    onSave({
      courseId: draft?.builtin ? draft.courseId : f.courseId,
      ...original,
      icon,
      ...(color ? { color } : {}),
      ...(f.link ? { link: f.link } : {}),
      ...(urls.length ? { images: urls } : {}),
      ...(JSON.stringify(en) === JSON.stringify(original) ? {} : { en }),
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
        {" " +
          tr(
            "Tulis dalam bahasa Indonesia; versi Inggrisnya tampil saat bahasa diganti.",
            "Write in Indonesian; the English version is shown when the language is switched.",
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
      <EnglishFields english={english} fields={fields} />
      {images.map(({ id, url }, i) => (
        <ImageInput
          key={id}
          label={`${tr("materi", "for material")} ${i + 1}`}
          value={url}
          onChange={(next) =>
            setImages((all) =>
              withBlank(
                all.map((x) => (x.id === id ? { ...x, url: next } : x)),
              ),
            )
          }
          onUploading={(active) => setUploads((n) => n + (active ? 1 : -1))}
        />
      ))}
      <IconPicker
        value={icon}
        onChange={setIcon}
        colorClass={color ? "" : courseColor}
        color={color || undefined}
      />
      <ColorPicker
        value={color}
        onChange={setColor}
        icon={icon}
        inherit={{
          label: tr("Ikuti course", "Same as course"),
          colorClass: courseColor,
        }}
      />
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
                {english.open && (
                  <input
                    value={section.en}
                    lang="en"
                    aria-label={tr("Nama tab (Inggris)", "Tab name (English)")}
                    placeholder={tr("Versi Inggris", "English version")}
                    onChange={(e) => updateSection(s, { en: e.target.value })}
                    maxLength={120}
                  />
                )}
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
                    {english.open && (
                      <input
                        value={step.en.title}
                        lang="en"
                        aria-label={tr(
                          "Judul langkah (Inggris)",
                          "Step title (English)",
                        )}
                        placeholder={tr("Versi Inggris", "English version")}
                        onChange={(e) =>
                          updateStep(s, i, {
                            en: { ...step.en, title: e.target.value },
                          })
                        }
                        maxLength={240}
                      />
                    )}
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
                    {english.open && (
                      <textarea
                        value={step.en.text}
                        lang="en"
                        aria-label={tr(
                          "Penjelasan (Inggris)",
                          "Explanation (English)",
                        )}
                        placeholder={tr("Versi Inggris", "English version")}
                        onChange={(e) =>
                          updateStep(s, i, {
                            en: { ...step.en, text: e.target.value },
                          })
                        }
                        maxLength={4000}
                        rows={2}
                      />
                    )}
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
      <button
        className="button"
        disabled={busy || uploading || english.translating}
      >
        {english.translating
          ? tr("Menerjemahkan…", "Translating…")
          : busy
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
