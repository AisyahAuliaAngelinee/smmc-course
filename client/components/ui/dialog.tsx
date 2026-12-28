"use client";
import * as D from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { usePreferences } from "@/lib/preferences";
export function Dialog({
  title,
  children,
  open,
  onOpenChange,
}: {
  title: string;
  children: React.ReactNode;
  open: boolean;
  onOpenChange: (value: boolean) => void;
}) {
  const { tr } = usePreferences();
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="dialog-overlay" />
        <D.Content className="dialog-content">
          <D.Title>{title}</D.Title>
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
