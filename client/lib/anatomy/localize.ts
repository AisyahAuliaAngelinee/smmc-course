import type { Lang, Theme } from "../preferences";
import { about, credits, labels, phrases, regions, systems } from "./content";
// Human Atlas 3D hanya tersedia dalam bahasa Mandarin/Inggris dan hasil build-nya tidak
// disimpan di repo. Teksnya diganti langsung di iframe (origin sama) sehingga tidak perlu build ulang.
const text: Record<string, Record<Lang, string>> = {};
for (const [source, id, en] of phrases) text[source] = { id, en };
for (const [source, id, en] of Object.values(regions))
  text[source] = { id, en };
for (const { name } of Object.values(systems)) text[name.en] ??= name;
// Semua versi menunjuk ke entri yang sama agar bahasa dapat diganti berkali-kali.
for (const entry of Object.values(text)) {
  text[entry.id] ??= entry;
  text[entry.en] ??= entry;
}
const css = `
#sysList .name small, .ptab small, .search-results .en, .tooltip small, #inspSub, #inspSport { display: none !important; }
:root[data-theme="dark"] {
  color-scheme: dark;
  --bg: #0f1a19; --bg2: #14211f; --card: rgba(24, 36, 34, 0.95); --ink: #e6efec; --ink2: #c3d0cb;
  --muted: #93a49e; --faint: #7d8f89; --line: #2b3b37; --chip: #22322f; --slate: #2f7f69; --slate2: #3b9279;
}
[data-theme="dark"] :is(#app, #scene) { background: radial-gradient(120% 90% at 50% 38%, #1b2a28 0%, #14201f 55%, #0f1a19 100%); }
[data-theme="dark"] :is(.seg button.active, .struct-chips button, .hotspot, .hs-label) { background: #2f423e; }
[data-theme="dark"] :is(.sys-list li:hover, .region-list li:hover, .region-list li.active, .search-results li.active, .search-results li:hover, .struct-chips button:hover, .ghost:hover, .badge) { background: #2a3b37; }
[data-theme="dark"] :is(.insp-desc, .rc-sec p, .rc-sec li, .modal-card p, .modal-card li) { color: #b9c8c2; }
[data-theme="dark"] .modal-card a { color: #6fcbb0; }
[data-theme="dark"] .modal { background: rgba(8, 16, 15, 0.7); }
[data-theme="dark"] :is(.slider .track, .loader-bar, .toggle) { background: #3a4b47; }
[data-theme="dark"] .toggle.on { background: var(--slate2); }
[data-theme="dark"] .slider .knob { box-shadow: 0 0 0 3px #22322f; }
`;
const ATTRIBUTES = ["title", "aria-label", "placeholder"];
type AtlasWindow = Window & {
  __atlas?: {
    atlas: { pieces: { en: string; s: string }[] };
    ui: {
      selected: number;
      selGroup: number[] | null;
      region: {
        id: string;
        chipGroups?: { p: { en: string } }[];
      } | null;
    };
  };
};
const setText = (el: Element | null | undefined, value: string) => {
  if (el && el.textContent !== value) el.textContent = value;
};
// Istilah anatomi memakai nama Inggris/Latin; hanya sisi tubuh yang diterjemahkan.
function structureName(en: string, lang: Lang) {
  const side = /^(Left|Right)\s+/.exec(en);
  if (lang === "en" || !side) return en;
  return `${en.slice(side[0].length)} (${side[1] === "Left" ? "kiri" : "kanan"})`;
}
function translate(root: Element, lang: Lang) {
  const doc = root.ownerDocument;
  const walker = doc.createTreeWalker(root, 4);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const raw = n.nodeValue || "",
      key = raw.trim(),
      entry = Object.hasOwn(text, key) ? text[key] : undefined;
    if (entry && entry[lang] !== key)
      n.nodeValue = raw.replace(key, entry[lang]);
  }
  for (const el of [root, ...root.querySelectorAll("*")])
    for (const name of ATTRIBUTES) {
      const key = el.getAttribute(name);
      if (key && Object.hasOwn(text, key) && text[key][lang] !== key)
        el.setAttribute(name, text[key][lang]);
    }
}
function paintNames(root: Element, lang: Lang) {
  const each = (selector: string, f: (el: Element) => void) => {
    if (root.matches(selector)) f(root);
    root.querySelectorAll(selector).forEach(f);
  };
  each("#sysList li", (li) => {
    const name = systems[(li as HTMLElement).dataset.sys || ""]?.name[lang];
    const node = li.querySelector(".name")?.firstChild;
    if (name && node && node.nodeValue !== name) node.nodeValue = name;
  });
  each("#regionList li", (li) => {
    const r = regions[(li as HTMLElement).dataset.id || ""];
    if (r) setText(li.querySelector(".rtag"), r[lang === "id" ? 3 : 4]);
  });
  each("#searchResults li[data-i]", (li) => {
    const en = li.querySelector(".en")?.textContent || "";
    const region = Object.values(regions).find((r) => r[2] === en);
    setText(
      li.querySelector(".zh"),
      region ? region[lang === "id" ? 1 : 2] : structureName(en, lang),
    );
    // Label sistem ditulis atlas dalam Mandarin; jumlah bagian (×2) dipertahankan.
    const tag = li.querySelector(".tag");
    if (tag) setText(tag, /×\d+/.exec(tag.textContent || "")?.[0] || "");
  });
  each("#tooltip", (tip) => {
    const en = tip.querySelector("small")?.textContent;
    if (en && tip.firstChild) {
      const name = structureName(en, lang);
      if (tip.firstChild.nodeValue !== name) tip.firstChild.nodeValue = name;
    }
  });
}
function paintInspector(doc: Document, lang: Lang) {
  const state = (doc.defaultView as AtlasWindow | null)?.__atlas;
  const piece = state?.atlas.pieces[state.ui.selected];
  if (!state || !piece) return;
  const system = systems[piece.s];
  const names = new Set(
    (state.ui.selGroup || []).map((i) =>
      state.atlas.pieces[i].en.replace(/^(Left|Right)\s+/, ""),
    ),
  );
  const both = (state.ui.selGroup?.length || 0) > 1 && names.size === 1;
  setText(
    doc.getElementById("inspTitle"),
    both
      ? `${[...names][0]} (${lang === "id" ? "kiri & kanan" : "both sides"})`
      : structureName(piece.en, lang),
  );
  if (system) {
    setText(doc.getElementById("inspSystem"), system.name[lang]);
    setText(doc.getElementById("inspDesc"), system.text[lang]);
  }
}
function paintRegion(doc: Document, lang: Lang) {
  const region = (doc.defaultView as AtlasWindow | null)?.__atlas?.ui.region;
  const r = region && regions[region.id];
  const body = doc.getElementById("rcBody");
  if (!region || !r || !body) return;
  const [name, tag, summary] = lang === "id" ? [1, 3, 5] : [2, 4, 6];
  setText(doc.getElementById("rcTitle"), r[name]);
  setText(doc.getElementById("rcSub"), r[tag]);
  setText(body.querySelector(".rc-sec p"), r[summary]);
  for (const section of body.querySelectorAll<HTMLElement>(".rc-sec")) {
    const title = section.querySelector("h4");
    if (!title) continue;
    const chips = section.querySelectorAll<HTMLElement>(".struct-chips button");
    if (chips.length) {
      setText(title, `${labels.structures[lang]} (${chips.length})`);
      chips.forEach((chip) => {
        const en = region.chipGroups?.[Number(chip.dataset.k)]?.p.en;
        const node = chip.lastChild;
        const label = en?.replace(/^(Left|Right)\s+/, "");
        if (label && node && node.nodeValue !== label) node.nodeValue = label;
      });
    } else if (section.querySelector(".tags"))
      setText(title, labels.sports[lang]);
    // Rincian lain hanya ada dalam bahasa Mandarin.
    else section.hidden = true;
  }
  setText(body.querySelector(".insp-note"), labels.disclaimer[lang]);
}
function paintModal(doc: Document, lang: Lang) {
  const body = doc.getElementById("modalBody");
  const title = body?.querySelector("h3")?.textContent;
  if (!body || !title) return;
  const source = [credits, about].find((c) =>
    [c.id, c.en].some((html) =>
      html.startsWith(`<h3>${title.replace("&", "&amp;")}</h3>`),
    ),
  );
  const next = source || (title.includes("使用指南") ? about : credits);
  // Judul Inggris buatan atlas sama dengan judul kita, jadi isi Mandarin diperiksa juga.
  const original = /[\u3400-\u9fff]/.test(body.textContent || "");
  if (!original && body.dataset.lang === lang) return;
  body.dataset.lang = lang;
  body.innerHTML = next[lang];
}
function paint(root: Element, lang: Lang) {
  const doc = root.ownerDocument;
  if (root.closest("#modalBody")) return paintModal(doc, lang);
  translate(root, lang);
  paintNames(root, lang);
  if (root.closest("#inspector") || root.querySelector("#inspector"))
    paintInspector(doc, lang);
  if (root.closest("#regionCard") || root.querySelector("#regionCard"))
    paintRegion(doc, lang);
  if (root.querySelector("#modalBody")) paintModal(doc, lang);
}
/** Menerapkan bahasa dan tema pada iframe atlas. Mengembalikan fungsi pembersih. */
export function localizeAtlas(
  frame: HTMLIFrameElement,
  lang: Lang,
  theme: Theme,
) {
  let doc: Document | null = null;
  try {
    doc = frame.contentDocument;
  } catch {}
  // Atlas dari origin lain tidak dapat diubah; biarkan apa adanya.
  const app = doc?.getElementById("app");
  if (!doc || !app) return;
  doc.documentElement.lang = lang;
  doc.documentElement.dataset.theme = theme;
  if (!doc.getElementById("smmc-style")) {
    const style = doc.createElement("style");
    style.id = "smmc-style";
    style.textContent = css;
    doc.head.append(style);
  }
  paint(app, lang);
  const observer = new MutationObserver((records) => {
    const roots = new Set<Element>();
    for (const { target } of records) {
      const el =
        target.nodeType === 1 ? (target as Element) : target.parentElement;
      if (el?.isConnected)
        roots.add(el.closest("#inspector, #regionCard, #modalBody, li") || el);
    }
    for (const root of roots) paint(root, lang);
    // Abaikan perubahan yang dibuat oleh penerjemah sendiri.
    observer.takeRecords();
  });
  observer.observe(app, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTRIBUTES,
  });
  return () => observer.disconnect();
}
