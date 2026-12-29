"use client";
import { ArrowLeft, ArrowRight, Megaphone, Settings2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Dialog } from "./ui/dialog";
import {
  announcedAt,
  loadAnnouncements,
  type Announcement,
} from "@/lib/announcements";
import { usePreferences } from "@/lib/preferences";
const NEW_FOR = 3 * 86400000;
export function AnnouncementDialog({
  item: original,
  onClose,
}: {
  item: Announcement | null;
  onClose: () => void;
}) {
  const { tr, tl, locale } = usePreferences();
  const item = original && tl(original);
  return (
    <Dialog
      title={item?.title || tr("Pengumuman", "Announcement")}
      open={!!item}
      onOpenChange={(v) => !v && onClose()}
    >
      {item && (
        <>
          <p className="modal-intro">{announcedAt(item, locale)}</p>
          <p className="material-content">
            {item.content ||
              tr("Tidak ada isi tambahan.", "No further details.")}
          </p>
        </>
      )}
    </Dialog>
  );
}
// Sorotan di bagian paling atas Ringkasan; semua pengumuman dapat dibuka dari sini.
export default function AnnouncementSpotlight({
  demo,
  onManage,
}: {
  demo: boolean;
  // Hanya untuk pengelola.
  onManage?: () => void;
}) {
  const { tr, tl, locale } = usePreferences();
  const [saved, setItems] = useState<Announcement[]>([]),
    [index, setIndex] = useState(0),
    [reading, setReading] = useState<Announcement | null>(null);
  useEffect(() => {
    loadAnnouncements(demo)
      .then(setItems)
      .catch(() => {});
  }, [demo]);
  const items = saved.map(tl);
  const item = items[index];
  // Dashboard tidak menampilkan bagian kosong.
  if (!item) return null;
  const move = (step: number) =>
    setIndex((index + step + items.length) % items.length);
  return (
    <motion.section
      className={items.length > 1 ? "spotlight" : "spotlight single"}
      aria-label={tr("Pengumuman", "Announcements")}
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="spotlight-main">
        <motion.span
          className="spotlight-art"
          aria-hidden="true"
          animate={{ rotate: [-14, -6, -14] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          <Megaphone size={170} strokeWidth={1} />
        </motion.span>
        <div className="spotlight-tags">
          <span>
            <Megaphone size={13} /> {tr("PENGUMUMAN", "ANNOUNCEMENT")}
          </span>
          {Date.now() - Date.parse(item.createdAt) < NEW_FOR && (
            <span className="fresh">{tr("BARU", "NEW")}</span>
          )}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            className="spotlight-text"
            key={item.id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.2 }}
          >
            <time dateTime={item.createdAt}>{announcedAt(item, locale)}</time>
            <h2>{item.title}</h2>
            {item.content && <p>{item.content}</p>}
          </motion.div>
        </AnimatePresence>
        <div className="spotlight-actions">
          {item.content && (
            <button className="button light" onClick={() => setReading(item)}>
              {tr("Baca selengkapnya", "Read more")} <ArrowRight size={16} />
            </button>
          )}
          {onManage && (
            <button className="spotlight-ghost" onClick={onManage}>
              <Settings2 size={15} /> {tr("Kelola", "Manage")}
            </button>
          )}
          {items.length > 1 && (
            <div className="spotlight-steps">
              <button
                aria-label={tr(
                  "Pengumuman sebelumnya",
                  "Previous announcement",
                )}
                onClick={() => move(-1)}
              >
                <ArrowLeft size={16} />
              </button>
              <span>
                {index + 1} / {items.length}
              </span>
              <button
                aria-label={tr("Pengumuman berikutnya", "Next announcement")}
                onClick={() => move(1)}
              >
                <ArrowRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
      {items.length > 1 && (
        <ul className="spotlight-list">
          {items.map((a, i) => (
            <li key={a.id}>
              <button
                aria-current={i === index ? "true" : undefined}
                onClick={() => setIndex(i)}
              >
                {i === index && (
                  <motion.span
                    className="spotlight-active"
                    layoutId="spotlight-active"
                    transition={{ duration: 0.2 }}
                  />
                )}
                <strong>{a.title}</strong>
                <small>{announcedAt(a, locale)}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
      <AnnouncementDialog item={reading} onClose={() => setReading(null)} />
    </motion.section>
  );
}
