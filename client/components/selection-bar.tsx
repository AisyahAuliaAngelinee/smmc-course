"use client";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Checkbox } from "./ui/checkbox";
import { ConfirmDialog } from "./ui/confirm-dialog";
import { usePreferences } from "@/lib/preferences";
type Item = { id: string; title: string };
type Selection = { items: Item[]; noun: string; picked: string[] };
export function SelectAll({
  items,
  noun,
  picked,
  onPick,
}: Selection & { onPick: (ids: string[]) => void }) {
  const { tr } = usePreferences();
  const count = items.filter((item) => picked.includes(item.id)).length;
  // Pilihan di kelompok lain pada halaman yang sama tidak ikut berubah.
  const others = picked.filter((id) => !items.some((item) => item.id === id));
  return (
    <Checkbox
      aria-label={`${tr("Pilih semua", "Select all")} ${noun}`}
      checked={
        count > 0 && count === items.length
          ? true
          : count
            ? "indeterminate"
            : false
      }
      onCheckedChange={(v) =>
        onPick(v === true ? [...others, ...items.map((i) => i.id)] : others)
      }
    />
  );
}
// Tombol hapus untuk yang dicentang, dengan persetujuan lewat popup.
export function DeleteSelected({
  items,
  noun,
  picked,
  warning,
  onDelete,
}: Selection & {
  // Dampak tambahan dari pilihan saat ini.
  warning?: string;
  onDelete: (ids: string[]) => Promise<void>;
}) {
  const { tr } = usePreferences();
  const [confirming, setConfirming] = useState(false);
  const chosen = items.filter((item) => picked.includes(item.id));
  if (!chosen.length) return null;
  return (
    <>
      <button
        className="button button-sm danger"
        onClick={() => setConfirming(true)}
      >
        <Trash2 size={14} /> {tr("Hapus yang dipilih", "Delete selected")}
      </button>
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
    </>
  );
}
// Baris di atas kumpulan kartu: pilih semua, jumlah terpilih, dan hapus sekaligus.
export default function SelectionBar({
  onPick,
  ...rest
}: Parameters<typeof DeleteSelected>[0] & {
  onPick: (ids: string[]) => void;
}) {
  const { tr } = usePreferences();
  const { items, noun, picked } = rest;
  if (!items.length) return null;
  const count = items.filter((item) => picked.includes(item.id)).length;
  return (
    <div className="selection-bar">
      <label>
        <SelectAll items={items} noun={noun} picked={picked} onPick={onPick} />
        {count
          ? `${count} ${noun} ${tr("dipilih", "selected")}`
          : `${tr("Pilih semua", "Select all")} ${noun}`}
      </label>
      <DeleteSelected {...rest} />
    </div>
  );
}
