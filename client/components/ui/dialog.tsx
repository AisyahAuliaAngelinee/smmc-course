"use client";
import { Dialog as D } from "radix-ui";
import { X } from "lucide-react";
import { usePreferences } from "@/lib/preferences";
export function Dialog({
  title,
  banner,
  children,
  open,
  onOpenChange,
}: {
  title: string;
  // Kepala dialog bergambar; judulnya tetap dibacakan pembaca layar.
  banner?: React.ReactNode;
  children: React.ReactNode;
  open: boolean;
  onOpenChange: (value: boolean) => void;
}) {
  const { tr } = usePreferences();
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="dialog-overlay" />
        <D.Content
          className={banner ? "dialog-content with-banner" : "dialog-content"}
          // Menutup pemberitahuan tidak ikut menutup dialog.
          onInteractOutside={(e) =>
            (e.target as Element).closest?.("[data-sonner-toaster]") &&
            e.preventDefault()
          }
        >
          <D.Title className={banner ? "sr-only" : undefined}>{title}</D.Title>
          {banner}
          <D.Description className="sr-only">
            {tr(
              "Detail dan tindakan SMMC Course",
              "SMMC Course details and actions",
            )}
          </D.Description>
          <D.Close
            className="icon-button dialog-close"
            aria-label={tr("Tutup", "Close")}
          >
            <X size={20} />
          </D.Close>
          {children}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
