// Penerjemah bawaan Chrome di komputer: gratis, tanpa API key, dan teks tidak keluar dari perangkat.
type Translator = {
  translate: (text: string) => Promise<string>;
  destroy: () => void;
};
type TranslatorApi = {
  create: (options: {
    sourceLanguage: string;
    targetLanguage: string;
    signal: AbortSignal;
  }) => Promise<Translator>;
};
const translatorApi = () =>
  (globalThis as { Translator?: TranslatorApi }).Translator;
export const canTranslate = () => !!translatorApi();
// Terjemahan yang sama dengan teks aslinya dianggap belum diisi.
export const ownEnglish = (text = "", en = "") => (en === text ? "" : en);
export type EnglishText = {
  text: string;
  en: string;
  limit: number;
  // Isi sebelum diubah, untuk mengenali terjemahan yang sudah usang.
  was?: { text: string; en: string };
};
// Paket bahasa diunduh sekali saat pertama dipakai.
const open = () =>
  translatorApi()
    ?.create({
      sourceLanguage: "id",
      targetLanguage: "en",
      signal: AbortSignal.timeout(90000),
    })
    .catch(() => null);
// Terjemahan yang ditulis sendiri dipertahankan; yang kosong atau usang diterjemahkan.
// Tanpa penerjemah, teks Indonesia dipakai agar halaman tidak pernah kosong.
export async function fillEnglish(fields: EnglishText[]) {
  const items = fields.map(({ text, en, limit, was }) => ({
    text: text.trim(),
    en: en.trim(),
    limit,
    stale: !!was && text.trim() !== was.text && en.trim() === was.en,
  }));
  const pending = items.filter((f) => f.text && (!f.en || f.stale));
  const translator = pending.length ? await open() : null;
  let missing = false;
  const texts: string[] = [];
  for (const f of items) {
    if (!pending.includes(f)) {
      texts.push(f.stale ? "" : f.en);
      continue;
    }
    try {
      if (!translator) throw Error();
      // Per baris agar susunan paragraf tetap sama.
      const lines: string[] = [];
      for (const line of f.text.split("\n"))
        lines.push(line.trim() ? await translator.translate(line) : "");
      texts.push(lines.join("\n").trim().slice(0, f.limit) || f.text);
    } catch {
      missing = true;
      texts.push(f.en || f.text);
    }
  }
  translator?.destroy();
  return { texts, missing };
}
