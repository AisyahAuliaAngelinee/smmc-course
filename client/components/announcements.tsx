"use client";
import { useEffect, useState } from "react";
import { ArrowRight, Eye, Plus } from "lucide-react";
import { toast } from "sonner";
import { AnnouncementDialog } from "./announcement-spotlight";
import EnglishFields, { useEnglish, type EnglishField } from "./english-fields";
import { ActionMenu } from "./card-tools";
import { DeleteSelected, SelectAll } from "./selection-bar";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import { Dialog } from "./ui/dialog";
import {
  DEMO_KEY,
  announcedAt,
  loadAnnouncements,
  type Announcement,
} from "@/lib/announcements";
import { api, deleteEach } from "@/lib/api";
import { usePreferences } from "@/lib/preferences";
export default function Announcements({
  staff,
  demo,
}: {
  staff: boolean;
  demo: boolean;
}) {
  const { tr, te, tl, locale } = usePreferences();
  // null berarti masih dimuat.
  const [items, setItems] = useState<Announcement[] | null>(null),
    [loadFailed, setLoadFailed] = useState(false),
    // "new" untuk pengumuman baru, atau pengumuman yang sedang diubah.
    [form, setForm] = useState<Announcement | "new" | null>(null),
    [reading, setReading] = useState<Announcement | null>(null),
    [picked, setPicked] = useState<string[]>([]),
    [busy, setBusy] = useState(false);
  const english = useEnglish();
  useEffect(() => {
    loadAnnouncements(demo)
      .then(setItems)
      .catch(() => setLoadFailed(true));
  }, [demo]);
  const draft = form === "new" ? null : form;
  const list = items || [];
  const fields: EnglishField[] = [
    {
      name: "title",
      label: tr("Judul pengumuman", "Announcement title"),
      limit: 240,
      text: draft?.title,
      en: draft?.en?.title,
    },
    {
      name: "content",
      label: tr("Isi pengumuman", "Announcement content"),
      limit: 10000,
      multiline: true,
      text: draft?.content,
      en: draft?.en?.content,
    },
  ];
  const noun = tr("pengumuman", "announcements");
  function save(next: Announcement[]) {
    if (demo) localStorage.setItem(DEMO_KEY, JSON.stringify(next));
    setItems(next);
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    try {
      const data = await english.read(form, fields);
      if (draft) {
        const item = demo
          ? { ...draft, ...data }
          : await api("PUT", "/announcements/" + draft.id, data);
        save(list.map((a) => (a.id === draft.id ? item : a)));
        toast.success(tr("Pengumuman diperbarui.", "Announcement updated."));
      } else {
        const item = demo
          ? {
              ...data,
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
            }
          : await api("POST", "/announcements", data);
        save([item, ...list]);
        toast.success(tr("Pengumuman diterbitkan.", "Announcement published."));
      }
      setForm(null);
    } catch (e) {
      toast.error(te((e as Error).message));
    } finally {
      setBusy(false);
    }
  }
  async function remove(ids: string[]) {
    const { removed, error } = await deleteEach("/announcements", ids, demo);
    save(list.filter((a) => !removed.includes(a.id)));
    setPicked((all) => all.filter((id) => !removed.includes(id)));
    if (error) toast.error(te(error));
    else
      toast.success(
        removed.length > 1
          ? tr(
              `${removed.length} pengumuman dihapus.`,
              `${removed.length} announcements deleted.`,
            )
          : tr("Pengumuman dihapus.", "Announcement deleted."),
      );
  }
  return (
    <>
      {staff && (
        <div className="table-tools">
          <Button onClick={() => setForm("new")}>
            <Plus size={17} /> {tr("Buat pengumuman", "Create announcement")}
          </Button>
          <DeleteSelected
            items={list}
            noun={noun}
            picked={picked}
            onDelete={remove}
          />
        </div>
      )}
      {loadFailed && (
        <p role="status" className="info-box">
          {tr(
            "Pengumuman belum dapat dimuat.",
            "Announcements could not be loaded.",
          )}
        </p>
      )}
      <div className="table-wrap">
        <table className="announcement-table">
          <thead>
            <tr>
              {staff && (
                <th className="narrow">
                  <SelectAll
                    items={list}
                    noun={noun}
                    picked={picked}
                    onPick={setPicked}
                  />
                </th>
              )}
              <th>{tr("Judul", "Title")}</th>
              <th>{tr("Deskripsi", "Description")}</th>
              <th>{tr("Dibuat", "Created at")}</th>
              <th className="narrow">{tr("Aksi", "Action")}</th>
            </tr>
          </thead>
          <tbody>
            {list.map(tl).map((a) => (
              <tr key={a.id} data-picked={picked.includes(a.id) || undefined}>
                {staff && (
                  <td className="narrow">
                    <Checkbox
                      aria-label={`${tr("Pilih", "Select")} ${a.title}`}
                      checked={picked.includes(a.id)}
                      onCheckedChange={(v) =>
                        setPicked((all) =>
                          v === true
                            ? [...all, a.id]
                            : all.filter((id) => id !== a.id),
                        )
                      }
                    />
                  </td>
                )}
                <td>
                  <button className="row-title" onClick={() => setReading(a)}>
                    {a.title}
                  </button>
                </td>
                <td className="excerpt">{a.content || "—"}</td>
                <td>
                  <time dateTime={a.createdAt}>{announcedAt(a, locale)}</time>
                </td>
                <td className="narrow">
                  <div className="table-actions">
                    <button
                      className="button button-sm secondary"
                      aria-label={`Detail ${a.title}`}
                      onClick={() => setReading(a)}
                    >
                      <Eye size={15} /> <span>Detail</span>
                    </button>
                    {staff && (
                      <ActionMenu
                        title={a.title}
                        // Form selalu berisi teks asli, bukan terjemahannya.
                        onEdit={() =>
                          setForm(list.find((x) => x.id === a.id) || null)
                        }
                        onDelete={() => remove([a.id])}
                      />
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items?.length === 0 && (
          <div className="empty">
            {tr("Belum ada pengumuman.", "No announcements yet.")}
          </div>
        )}
      </div>
      <AnnouncementDialog item={reading} onClose={() => setReading(null)} />
      <Dialog
        title={
          draft
            ? tr("Ubah pengumuman", "Edit announcement")
            : tr("Buat pengumuman", "Create announcement")
        }
        open={!!form && staff}
        onOpenChange={(v) => !v && setForm(null)}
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
          <EnglishFields english={english} fields={fields} />
          <button className="button" disabled={busy}>
            {english.translating
              ? tr("Menerjemahkan…", "Translating…")
              : busy
              ? tr("Menyimpan…", "Saving…")
              : draft
                ? tr("Simpan perubahan", "Save changes")
                : tr("Terbitkan pengumuman", "Publish announcement")}
            <ArrowRight size={16} />
          </button>
        </form>
      </Dialog>
    </>
  );
}
