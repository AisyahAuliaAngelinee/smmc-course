"use client";
import * as A from "@animate-ui/react/primitives/radix-ui/alert-dialog";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { usePreferences } from "@/lib/preferences";
// shadcn/ui Alert Dialog dengan animasi Animate UI, untuk persetujuan sebelum menghapus.
export function ConfirmDialog({
  title,
  description,
  open,
  onOpenChange,
  onConfirm,
}: {
  title: string;
  description: string;
  open: boolean;
  onOpenChange: (value: boolean) => void;
  onConfirm: () => Promise<void>;
}) {
  const { tr } = usePreferences();
  const [busy, setBusy] = useState(false);
  async function confirm() {
    setBusy(true);
    await onConfirm();
    setBusy(false);
    onOpenChange(false);
  }
  return (
    <A.Root open={open} onOpenChange={(v) => !busy && onOpenChange(v)}>
      <A.AlertDialogPortal>
        <A.AlertDialogOverlay className="dialog-overlay" />
        <A.AlertDialogContent className="confirm-dialog">
          <A.AlertDialogTitle>{title}</A.AlertDialogTitle>
          <A.AlertDialogDescription>{description}</A.AlertDialogDescription>
          <div className="confirm-actions">
            <A.AlertDialogCancel className="button secondary" disabled={busy}>
              {tr("Batal", "Cancel")}
            </A.AlertDialogCancel>
            <button className="button danger" disabled={busy} onClick={confirm}>
              <Trash2 size={15} />
              {busy ? tr("Menghapus…", "Deleting…") : tr("Ya, hapus", "Delete")}
            </button>
          </div>
        </A.AlertDialogContent>
      </A.AlertDialogPortal>
    </A.Root>
  );
}
