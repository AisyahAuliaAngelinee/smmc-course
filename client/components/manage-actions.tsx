"use client";
import { useState } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";
import { usePreferences } from "@/lib/preferences";
// Tombol ikon ubah dan hapus untuk pengelola; hapus selalu meminta konfirmasi.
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
            {tr("Hapus?", "Delete?")} {warning}
          </span>
          <button
            className="danger"
            disabled={busy}
            onClick={remove}
            aria-label={tr("Ya, hapus", "Yes, delete")}
            title={tr("Ya, hapus", "Yes, delete")}
          >
            <Check size={15} />
          </button>
          <button
            disabled={busy}
            onClick={() => setConfirming(false)}
            aria-label={tr("Batal", "Cancel")}
            title={tr("Batal", "Cancel")}
          >
            <X size={15} />
          </button>
        </>
      ) : (
        <>
          <button
            onClick={onEdit}
            aria-label={`${tr("Ubah", "Edit")} ${label}`}
            title={tr("Ubah", "Edit")}
          >
            <Pencil size={15} />
          </button>
          <button
            className="danger"
            onClick={() => setConfirming(true)}
            aria-label={`${tr("Hapus", "Delete")} ${label}`}
            title={tr("Hapus", "Delete")}
          >
            <Trash2 size={15} />
          </button>
        </>
      )}
    </div>
  );
}
