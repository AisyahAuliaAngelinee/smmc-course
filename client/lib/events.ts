import type { IconName } from "./icons";
export type Event = {
  id: string;
  title: string;
  desc?: string;
  // Event lama belum memiliki ikon dan warna.
  icon?: IconName;
  color?: string;
  date: string;
  time: string;
  en?: { title: string; desc: string };
};
export const EVENT_COLOR = "#1f7a63";
export const EVENT_ICON: IconName = "calendar";
// Agenda dari server, atau dari browser pada mode demo.
export async function loadEvents(demo: boolean): Promise<Event[]> {
  if (demo) return JSON.parse(localStorage.getItem("smmc-events") || "[]");
  const r = await fetch("/api/events");
  if (!r.ok) throw Error("Gagal memuat");
  return r.json();
}
export const eventStart = (e: Pick<Event, "date" | "time">) =>
  new Date(`${e.date}T${e.time}:00+07:00`).getTime();
export const byTime = (a: Event, b: Event) => eventStart(a) - eventStart(b);
