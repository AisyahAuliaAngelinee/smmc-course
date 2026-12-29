export type Announcement = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  en?: { title: string; content: string };
};
export const DEMO_KEY = "smmc-announcements";
// Terbaru lebih dulu.
export async function loadAnnouncements(
  demo: boolean,
): Promise<Announcement[]> {
  if (demo) return JSON.parse(localStorage.getItem(DEMO_KEY) || "[]");
  const r = await fetch("/api/announcements");
  if (!r.ok) throw Error("Gagal memuat");
  return r.json();
}
export const announcedAt = (a: Announcement, locale: string) =>
  new Date(a.createdAt).toLocaleString(locale, {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }) + " WIB";
