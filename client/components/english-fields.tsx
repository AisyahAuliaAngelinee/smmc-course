"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { usePreferences } from "@/lib/preferences";
import {
  canTranslate,
  fillEnglish,
  ownEnglish,
  type EnglishText,
} from "@/lib/translate";
export type EnglishField = {
  // Nama isian bahasa Indonesianya; isian Inggris memakai awalan "en.".
  name: string;
  label: string;
  limit: number;
  multiline?: boolean;
  // Isi tersimpan, kosong untuk konten baru.
  text?: string;
  en?: string;
};
export function useEnglish() {
  const { tr } = usePreferences();
  // Tanpa penerjemah otomatis, isian langsung dibuka agar tidak terlewat.
  const [open, setOpen] = useState(() => !canTranslate()),
    [translating, setTranslating] = useState(false);
  async function fill(fields: EnglishText[]) {
    setTranslating(true);
    const { texts, missing } = await fillEnglish(fields).finally(() =>
      setTranslating(false),
    );
    if (missing)
      toast.info(
        tr(
          "Sebagian teks belum diterjemahkan ke bahasa Inggris. Isi versi Inggrisnya lewat menu Ubah, atau simpan ulang dari Chrome di komputer.",
          "Some text has not been translated into English. Fill in the English version from the Edit menu, or save again from Chrome on a computer.",
        ),
        { duration: 9000 },
      );
    return texts;
  }
  // Isi form beserta kolom en, atau tanpa en bila semua teksnya sama.
  async function read(form: HTMLFormElement, fields: EnglishField[]) {
    const all = Object.fromEntries(new FormData(form)) as Record<
      string,
      string
    >;
    const data = Object.fromEntries(
      Object.entries(all).filter(([key]) => !key.startsWith("en.")),
    );
    const texts = await fill(fields.map((f) => englishText(all, f)));
    const same = fields.every((f, i) => texts[i] === all[f.name].trim());
    return {
      ...data,
      en: same
        ? undefined
        : Object.fromEntries(fields.map((f, i) => [f.name, texts[i]])),
    };
  }
  return { open, setOpen, translating, fill, read };
}
export const englishText = (
  data: Record<string, string>,
  { name, limit, text, en }: EnglishField,
): EnglishText => ({
  text: data[name],
  en: data["en." + name] || "",
  limit,
  was: text === undefined ? undefined : { text, en: ownEnglish(text, en) },
});
export default function EnglishFields({
  english: { open, setOpen },
  fields,
}: {
  english: ReturnType<typeof useEnglish>;
  fields: EnglishField[];
}) {
  const { tr } = usePreferences();
  return (
    <fieldset className="section-editor">
      <legend>
        <button
          type="button"
          className="section-toggle"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <ChevronDown size={15} />
          {tr("Versi Inggris", "English version")}
          <small>
            {canTranslate()
              ? tr("otomatis", "automatic")
              : tr("opsional", "optional")}
          </small>
        </button>
      </legend>
      {/* Tetap terpasang saat dilipat agar isinya ikut tersimpan. */}
      <div hidden={!open}>
        <p className="modal-intro">
          {canTranslate()
            ? tr(
                "Bagian yang kosong diterjemahkan otomatis saat disimpan. Penyimpanan pertama bisa lebih lama karena browser mengunduh paket bahasa.",
                "Empty fields are translated automatically when you save. The first save may take longer while the browser downloads its language pack.",
              )
            : tr(
                "Browser ini tidak memiliki penerjemah otomatis. Isi sendiri, atau simpan dari Chrome di komputer. Bagian yang kosong memakai teks Indonesia.",
                "This browser has no built-in translator. Fill these in yourself, or save from Chrome on a computer. Empty fields use the Indonesian text.",
              )}
        </p>
        {fields.map(({ name, label, limit, multiline, text, en }) => (
          <label key={name}>
            {label} (English)
            {multiline ? (
              <textarea
                name={"en." + name}
                lang="en"
                defaultValue={ownEnglish(text, en)}
                maxLength={limit}
                rows={3}
              />
            ) : (
              <input
                name={"en." + name}
                lang="en"
                defaultValue={ownEnglish(text, en)}
                maxLength={limit}
              />
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
