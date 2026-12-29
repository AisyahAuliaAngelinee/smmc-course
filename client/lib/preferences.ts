"use client";
import { useSyncExternalStore } from "react";
import { serverMessages, values, type Text } from "./content";
export type Lang = "id" | "en";
export type Theme = "light" | "dark";
export const LANG_KEY = "smmc-lang";
export const THEME_KEY = "smmc-theme";
// Atribut <html> menjadi sumber kebenaran; diisi skrip di layout sebelum halaman tampil.
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};
function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
  listeners.forEach((f) => f());
}
export function setLang(lang: Lang) {
  document.documentElement.lang = lang;
  save(LANG_KEY, lang);
}
export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  save(THEME_KEY, theme);
}
export function usePreferences() {
  const lang = useSyncExternalStore<Lang>(
    subscribe,
    () => (document.documentElement.lang === "en" ? "en" : "id"),
    () => "id",
  );
  const theme = useSyncExternalStore<Theme>(
    subscribe,
    () =>
      document.documentElement.dataset.theme === "dark" ? "dark" : "light",
    () => "light",
  );
  return {
    lang,
    theme,
    locale: lang === "en" ? "en-US" : "id-ID",
    // Teks antarmuka.
    tr: (id: string, en: string) => (lang === "en" ? en : id),
    // Teks konten dari lib/content.
    tx: (text: Text) => text[lang],
    // Konten buatan pengelola; tanpa terjemahan tetap memakai teks aslinya.
    tl: <T extends { en?: object }>(item: T): T =>
      lang === "en" ? { ...item, ...item.en } : item,
    // Nilai yang tersimpan di database tetap berbahasa Indonesia.
    tv: (value: string) => (lang === "en" && values[value]) || value,
    // Pesan kesalahan dari server.
    te: (message: string) =>
      (lang === "en" && serverMessages[message]) || message,
  };
}
