"use client";
import { useEffect, useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { Dialog } from "./ui/dialog";
import { Button } from "./ui/button";
import { usePreferences } from "@/lib/preferences";
type Announcement = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
};
const DEMO_KEY = "smmc-announcements";
async function load(demo: boolean): Promise<Announcement[]> {
  if (demo) return JSON.parse(localStorage.getItem(DEMO_KEY) || "[]");
  const r = await fetch("/api/announcements");
  if (!r.ok) throw Error("Gagal memuat");
  return r.json();
}
export default function Announcements({
  staff,
  demo,
}: {
  staff: boolean;
  demo: boolean;
}) {
  const { tr, te, locale } = usePreferences();
  // null berarti masih dimuat.
  const [items, setItems] = useState<Announcement[] | null>(null),
    [loadFailed, setLoadFailed] = useState(false),
    [open, setOpen] = useState(false),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    load(demo)
      .then(setItems)
      .catch(() => setLoadFailed(true));
  }, [demo]);
  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      let item = {
        ...data,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      } as Announcement;
      if (!demo) {
        const r = await fetch("/api/announcements", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const body = await r.json().catch(() => null);
        if (!r.ok)
          throw Error(te(body?.message || "Pengumuman gagal disimpan"));
        item = body;
      }
      const updated = [item, ...(items || [])];
      if (demo) localStorage.setItem(DEMO_KEY, JSON.stringify(updated));
      setItems(updated);
      setOpen(false);
      setMessage(tr("Pengumuman diterbitkan.", "Announcement published."));
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const status = message && (
    <p role="status" className="info-box">
      {message}
    </p>
  );
  return (
    <>
      {staff && (
        <Button
          onClick={() => {
            setMessage("");
            setOpen(true);
          }}
        >
          <Plus size={17} /> {tr("Buat pengumuman", "Create announcement")}
        </Button>
      )}
      {!open && status}
      {loadFailed && (
        <p role="status" className="info-box">
          {tr(
            "Pengumuman belum dapat dimuat.",
            "Announcements could not be loaded.",
          )}
        </p>
      )}
      <div className="announcement-list">
        {items?.map((a) => (
          <article className="announcement" key={a.id}>
            <time dateTime={a.createdAt}>
              {new Date(a.createdAt).toLocaleString(locale, {
                dateStyle: "long",
                timeStyle: "short",
                timeZone: "Asia/Jakarta",
              })}{" "}
              WIB
            </time>
            <h2>{a.title}</h2>
            <p>{a.content}</p>
          </article>
        ))}
      </div>
      {items?.length === 0 && (
        <div className="empty">
          {tr("Belum ada pengumuman.", "No announcements yet.")}
        </div>
      )}
      <Dialog
        title={tr("Buat pengumuman", "Create announcement")}
        open={open && staff}
        onOpenChange={(v) => {
          setOpen(v);
          setMessage("");
        }}
      >
        <form onSubmit={create}>
          <p className="modal-intro">
            {tr(
              "Pengumuman langsung terlihat oleh semua pengunjung.",
              "Announcements are visible to every visitor immediately.",
            )}
          </p>
          <label>
            {tr("Judul pengumuman", "Announcement title")}
            <input name="title" required minLength={3} maxLength={120} />
          </label>
          <label>
            {tr("Isi pengumuman", "Announcement content")}
            <textarea
              name="content"
              required
              minLength={10}
              maxLength={5000}
              rows={7}
            />
          </label>
          {status}
          <button className="button" disabled={busy}>
            {busy
              ? tr("Menyimpan…", "Saving…")
              : tr("Terbitkan pengumuman", "Publish announcement")}
            <ArrowRight size={16} />
          </button>
        </form>
      </Dialog>
    </>
  );
}
