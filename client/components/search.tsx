"use client";
import { useEffect, useRef, useState } from "react";
import { Search as SearchIcon, X } from "lucide-react";
import { usePreferences } from "@/lib/preferences";
export type SearchItem = {
  id: string;
  label: string;
  // Jenis hasil, misalnya "Course" atau "Panduan".
  kind: string;
  // Teks tambahan yang ikut dicari tetapi tidak ditampilkan.
  keywords?: string;
  open: () => void;
};
const MAX_RESULTS = 8;
export default function Search({ items }: { items: SearchItem[] }) {
  const { tr } = usePreferences();
  const [query, setQuery] = useState(""),
    [active, setActive] = useState(0),
    [focused, setFocused] = useState(false),
    // Di ponsel kolom pencarian dibuka lewat ikon dan menutupi navbar.
    [expanded, setExpanded] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (expanded) input.current?.focus();
  }, [expanded]);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const label = (i: SearchItem) => i.label.toLowerCase();
  const results = words.length
    ? items
        .filter((i) =>
          words.every((w) =>
            `${label(i)} ${i.kind.toLowerCase()} ${i.keywords?.toLowerCase() || ""}`.includes(
              w,
            ),
          ),
        )
        // Kecocokan pada judul tampil sebelum kecocokan pada isi.
        .sort(
          (a, b) =>
            Number(words.every((w) => label(b).includes(w))) -
            Number(words.every((w) => label(a).includes(w))),
        )
        .slice(0, MAX_RESULTS)
    : [];
  const visible = focused && words.length > 0;
  function close() {
    setQuery("");
    setExpanded(false);
    input.current?.blur();
  }
  function choose(item?: SearchItem) {
    if (!item) return;
    close();
    item.open();
  }
  const title = tr("Cari", "Search");
  return (
    <>
      <button
        className="icon-button search-toggle"
        aria-label={title}
        onClick={() => setExpanded(true)}
      >
        <SearchIcon size={19} />
      </button>
      <div
        className={expanded ? "nav-search expanded" : "nav-search"}
        role="search"
      >
        <SearchIcon size={16} aria-hidden="true" />
        <input
          ref={input}
          role="combobox"
          aria-label={title}
          aria-expanded={visible}
          aria-controls="search-results"
          aria-autocomplete="list"
          aria-activedescendant={
            visible && results[active] ? "search-result-" + active : undefined
          }
          placeholder={tr(
            "Cari course, materi, panduan…",
            "Search courses, material, guides…",
          )}
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            setExpanded(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
            else if (e.key === "Enter") {
              // Tanpa ini Enter ikut menekan tombol tutup pada dialog yang baru dibuka.
              e.preventDefault();
              choose(results[active]);
            } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              const step = e.key === "ArrowDown" ? 1 : -1;
              if (results.length)
                setActive((active + step + results.length) % results.length);
            }
          }}
        />
        <button
          className="icon-button search-close"
          aria-label={tr("Tutup pencarian", "Close search")}
          onMouseDown={(e) => e.preventDefault()}
          onClick={close}
        >
          <X size={18} />
        </button>
        {visible && (
          <ul id="search-results" role="listbox" aria-label={title}>
            {results.map((item, i) => (
              <li
                key={item.id}
                id={"search-result-" + i}
                role="option"
                aria-selected={i === active}
                onMouseEnter={() => setActive(i)}
                // Cegah kolom kehilangan fokus sebelum klik diproses.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(item)}
              >
                <span>{item.label}</span>
                <small>{item.kind}</small>
              </li>
            ))}
            {!results.length && (
              <li className="search-empty" role="presentation">
                {tr("Tidak ada hasil.", "No results.")}
              </li>
            )}
          </ul>
        )}
      </div>
    </>
  );
}
