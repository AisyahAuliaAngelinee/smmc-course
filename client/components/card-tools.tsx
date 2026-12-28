"use client";
import * as M from "@animate-ui/react/primitives/radix-ui/dropdown-menu";
import { EllipsisVertical, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Checkbox } from "./ui/checkbox";
import { ConfirmDialog } from "./ui/confirm-dialog";
import { usePreferences } from "@/lib/preferences";
// Checkbox dan menu titik tiga di setiap kartu; hapus disetujui lewat popup.
export default function CardTools({
  title,
  warning,
  checked,
  onCheck,
  onEdit,
  onDelete,
}: {
  title: string;
  warning?: string;
  checked: boolean;
  onCheck: (checked: boolean) => void;
  onEdit: () => void;
  onDelete: () => Promise<void>;
}) {
  const { tr } = usePreferences();
  const [confirming, setConfirming] = useState(false);
  return (
    <>
      <Checkbox
        className="card-check"
        aria-label={`${tr("Pilih", "Select")} ${title}`}
        checked={checked}
        onCheckedChange={(v) => onCheck(v === true)}
      />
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
