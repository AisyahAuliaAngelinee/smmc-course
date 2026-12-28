"use client";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Checkbox } from "./ui/checkbox";
import { ConfirmDialog } from "./ui/confirm-dialog";
import { usePreferences } from "@/lib/preferences";
// Pilih semua dan hapus kartu yang dicentang sekaligus, dengan persetujuan lewat popup.
export default function SelectionBar({
  items,
  noun,
  picked,
  onPick,
  warning,
  onDelete,
}: {
  items: { id: string; title: string }[];
  noun: string;
  picked: string[];
  onPick: (ids: string[]) => void;
  // Dampak tambahan dari pilihan saat ini.
  warning?: string;
  onDelete: (ids: string[]) => Promise<void>;
}) {
  const { tr } = usePreferences();
  const [confirming, setConfirming] = useState(false);
  if (!items.length) return null;
  const chosen = items.filter((item) => picked.includes(item.id));
  // Pilihan di kelompok kartu lain pada halaman yang sama tidak ikut berubah.
  const others = picked.filter((id) => !items.some((item) => item.id === id));
  return (
    <div className="selection-bar">
      <label>
        <Checkbox
          checked={
            chosen.length === items.length
              ? true
              : chosen.length
                ? "indeterminate"
                : false
          }
          onCheckedChange={(v) =>
            onPick(v === true ? [...others, ...items.map((i) => i.id)] : others)
          }
        />
        {chosen.length
          ? `${chosen.length} ${noun} ${tr("dipilih", "selected")}`
          : `${tr("Pilih semua", "Select all")} ${noun}`}
      </label>
      {chosen.length > 0 && (
        <button
          className="button button-sm danger"
          onClick={() => setConfirming(true)}
        >
          <Trash2 size={14} /> {tr("Hapus yang dipilih", "Delete selected")}
        </button>
      )}
      <ConfirmDialog
        title={`${tr("Hapus", "Delete")} ${chosen.length} ${noun}?`}
        description={
          chosen.map((item) => item.title).join(", ") +
          ". " +
          (warning ? warning + " " : "") +
          tr("Tindakan ini permanen.", "This is permanent.")
        }
        open={confirming}
        onOpenChange={setConfirming}
        onConfirm={() => onDelete(chosen.map((item) => item.id))}
      />
    </div>
  );
}
