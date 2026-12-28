"use client";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { usePreferences } from "@/lib/preferences";
// Tombol ubah dan hapus untuk pengelola; hapus selalu meminta konfirmasi.
export default function ManageActions({
  label,
  warning,
  onEdit,
  onDelete,
}: {
  label: string;
  // Dampak tambahan yang perlu diketahui sebelum menghapus.
  warning?: string;
  onEdit: () => void;
  onDelete: () => Promise<void>;
}) {
  const { tr } = usePreferences();
  const [confirming, setConfirming] = useState(false),
    [busy, setBusy] = useState(false);
  async function remove() {
    setBusy(true);
    await onDelete();
    setBusy(false);
    setConfirming(false);
  }
  return (
    <div className="inline-actions manage-actions">
      {confirming ? (
        <>
          <span role="alert">
            {tr("Hapus permanen?", "Delete permanently?")} {warning}
          </span>
          <button className="danger" disabled={busy} onClick={remove}>
            {busy ? tr("Menghapus…", "Deleting…") : tr("Ya, hapus", "Delete")}
          </button>
          <button disabled={busy} onClick={() => setConfirming(false)}>
            {tr("Batal", "Cancel")}
          </button>
        </>
      ) : (
        <>
          <button
            onClick={onEdit}
            aria-label={`${tr("Ubah", "Edit")} ${label}`}
          >
            <Pencil size={13} /> {tr("Ubah", "Edit")}
          </button>
          <button
            className="danger"
            onClick={() => setConfirming(true)}
            aria-label={`${tr("Hapus", "Delete")} ${label}`}
          >
            <Trash2 size={13} /> {tr("Hapus", "Delete")}
          </button>
        </>
      )}
    </div>
  );
}
