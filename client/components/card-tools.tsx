"use client";
import * as M from "@animate-ui/react/primitives/radix-ui/dropdown-menu";
import { EllipsisVertical, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Checkbox } from "./ui/checkbox";
import { ConfirmDialog } from "./ui/confirm-dialog";
import { usePreferences } from "@/lib/preferences";
type Actions = {
  title: string;
  warning?: string;
  onEdit: () => void;
  onDelete: () => Promise<void>;
};
// Menu titik tiga berisi Ubah dan Hapus; hapus disetujui lewat popup.
export function ActionMenu({ title, warning, onEdit, onDelete }: Actions) {
  const { tr } = usePreferences();
  const [confirming, setConfirming] = useState(false);
  return (
    <>
      <M.Root>
        <M.DropdownMenuTrigger
          className="card-menu"
          aria-label={`${tr("Kelola", "Manage")} ${title}`}
        >
          <EllipsisVertical size={18} />
        </M.DropdownMenuTrigger>
        <M.DropdownMenuPortal>
          <M.DropdownMenuContent className="popover" align="end" sideOffset={6}>
            <M.DropdownMenuItem className="popover-item" onSelect={onEdit}>
              <Pencil size={14} /> {tr("Ubah", "Edit")}
            </M.DropdownMenuItem>
            <M.DropdownMenuItem
              className="popover-item danger"
              onSelect={() => setConfirming(true)}
            >
              <Trash2 size={14} /> {tr("Hapus", "Delete")}
            </M.DropdownMenuItem>
          </M.DropdownMenuContent>
        </M.DropdownMenuPortal>
      </M.Root>
      <ConfirmDialog
        title={`${tr("Hapus", "Delete")} ${title}?`}
        description={
          (warning ? warning + " " : "") +
          tr("Tindakan ini permanen.", "This is permanent.")
        }
        open={confirming}
        onOpenChange={setConfirming}
        onConfirm={onDelete}
      />
    </>
  );
}
// Checkbox dan menu titik tiga di pojok setiap kartu.
export default function CardTools({
  checked,
  onCheck,
  ...actions
}: Actions & { checked: boolean; onCheck: (checked: boolean) => void }) {
  const { tr } = usePreferences();
  return (
    <>
      <Checkbox
        className="card-check"
        aria-label={`${tr("Pilih", "Select")} ${actions.title}`}
        checked={checked}
        onCheckedChange={(v) => onCheck(v === true)}
      />
      <ActionMenu {...actions} />
    </>
  );
}
