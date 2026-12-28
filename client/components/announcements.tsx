"use client";
import { useEffect, useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { Dialog } from "./ui/dialog";
import { Button } from "./ui/button";
import CardTools from "./card-tools";
import SelectionBar from "./selection-bar";
import { api, deleteEach } from "@/lib/api";
import { usePreferences } from "@/lib/preferences";
type Announcement = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
};
const OVERVIEW_LIMIT = 3;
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
  overview = false,
}: {
  staff: boolean;
  demo: boolean;
  // Tampilan ringkas di dashboard: beberapa terbaru, sisanya dapat dibuka.
  overview?: boolean;
}) {
  const { tr, te, locale } = usePreferences();
  // null berarti masih dimuat.
  const [items, setItems] = useState<Announcement[] | null>(null),
    [loadFailed, setLoadFailed] = useState(false),
    // "new" untuk pengumuman baru, atau pengumuman yang sedang diubah.
    [form, setForm] = useState<Announcement | "new" | null>(null),
    [expanded, setExpanded] = useState(false),
    [picked, setPicked] = useState<string[]>([]),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    load(demo)
      .then(setItems)
      .catch(() => setLoadFailed(true));
  }, [demo]);
  const draft = form === "new" ? null : form;
  function save(list: Announcement[]) {
    if (demo) localStorage.setItem(DEMO_KEY, JSON.stringify(list));
    setItems(list);
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const list = items || [];
    try {
      if (draft) {
        const item = demo
          ? { ...draft, ...data }
          : await api("PUT", "/announcements/" + draft.id, data);
        save(list.map((a) => (a.id === draft.id ? item : a)));
        setMessage(tr("Pengumuman diperbarui.", "Announcement updated."));
      } else {
        const item = demo
          ? {
              ...data,
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
            }
          : await api("POST", "/announcements", data);
        save([item, ...list]);
        setMessage(tr("Pengumuman diterbitkan.", "Announcement published."));
      }
      setForm(null);
    } catch (e) {
      setMessage(te((e as Error).message));
    } finally {
      setBusy(false);
    }
  }
  async function remove(ids: string[]) {
    const { removed, error } = await deleteEach("/announcements", ids, demo);
    save((items || []).filter((a) => !removed.includes(a.id)));
    setPicked((all) => all.filter((id) => !removed.includes(id)));
    setMessage(
      error
        ? te(error)
        : removed.length > 1
          ? tr(
              `${removed.length} pengumuman dihapus.`,
              `${removed.length} announcements deleted.`,
            )
          : tr("Pengumuman dihapus.", "Announcement deleted."),
    );
  }
  const list = items || [];
  const shown = overview && !expanded ? list.slice(0, OVERVIEW_LIMIT) : list;
  const status = message && (
    <p role="status" className="info-box">
      {message}
    </p>
  );
  // Dashboard tidak menampilkan bagian kosong.
  if (overview && !list.length && !loadFailed && !message) return null;
  return (
    <section className={overview ? "overview-announcements" : undefined}>
      {overview && (
        <div className="section-heading">
          <h2>{tr("Pengumuman", "Announcements")}</h2>
          {list.length > OVERVIEW_LIMIT && (
            <button
              className="text-button"
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded
                ? tr("Tampilkan lebih sedikit", "Show fewer")
                : `${tr("Lihat semua", "View all")} (${list.length})`}
            </button>
          )}
        </div>
      )}
      {staff && !overview && (
        <Button
          onClick={() => {
            setMessage("");
            setForm("new");
          }}
        >
          <Plus size={17} /> {tr("Buat pengumuman", "Create announcement")}
        </Button>
      )}
      {!form && status}
      {loadFailed && (
        <p role="status" className="info-box">
          {tr(
            "Pengumuman belum dapat dimuat.",
            "Announcements could not be loaded.",
          )}
        </p>
      )}
      {staff && (
        <SelectionBar
          items={shown}
          noun={tr("pengumuman", "announcements")}
          picked={picked}
          onPick={setPicked}
          onDelete={remove}
        />
      )}
      <div className="announcement-list">
        {shown.map((a) => (
          <article className="announcement" key={a.id}>
            {staff && (
              <CardTools
                title={a.title}
                checked={picked.includes(a.id)}
                onCheck={(v) =>
                  setPicked((all) =>
                    v ? [...all, a.id] : all.filter((id) => id !== a.id),
                  )
                }
                onEdit={() => {
                  setMessage("");
                  setForm(a);
                }}
                onDelete={() => remove([a.id])}
              />
            )}
            <time dateTime={a.createdAt}>
              {new Date(a.createdAt).toLocaleString(locale, {
                dateStyle: "long",
                timeStyle: "short",
                timeZone: "Asia/Jakarta",
              })}{" "}
              WIB
            </time>
            <h2>{a.title}</h2>
            {a.content && <p>{a.content}</p>}
          </article>
        ))}
      </div>
      {items?.length === 0 && !overview && (
        <div className="empty">
          {tr("Belum ada pengumuman.", "No announcements yet.")}
        </div>
      )}
      <Dialog
        title={
          draft
            ? tr("Ubah pengumuman", "Edit announcement")
            : tr("Buat pengumuman", "Create announcement")
        }
        open={!!form && staff}
        onOpenChange={(v) => {
          if (!v) setForm(null);
          setMessage("");
        }}
      >
        <form onSubmit={submit}>
          <p className="modal-intro">
            {tr(
              "Pengumuman langsung terlihat oleh semua pengunjung.",
              "Announcements are visible to every visitor immediately.",
            )}
          </p>
          <label>
            {tr("Judul pengumuman", "Announcement title")}
            <input
              name="title"
              defaultValue={draft?.title}
              required
              minLength={3}
              maxLength={120}
            />
          </label>
          <label>
            {tr("Isi pengumuman (opsional)", "Announcement content (optional)")}
            <textarea
              name="content"
              defaultValue={draft?.content}
              maxLength={5000}
              rows={7}
            />
          </label>
          {status}
          <button className="button" disabled={busy}>
            {busy
              ? tr("Menyimpan…", "Saving…")
              : draft
                ? tr("Simpan perubahan", "Save changes")
                : tr("Terbitkan pengumuman", "Publish announcement")}
            <ArrowRight size={16} />
          </button>
        </form>
      </Dialog>
    </section>
  );
}
