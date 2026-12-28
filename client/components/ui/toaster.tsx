"use client";
import { Toaster as Sonner } from "sonner";
import { usePreferences } from "@/lib/preferences";
// shadcn/ui Sonner: pemberitahuan di kanan bawah untuk seluruh aplikasi.
export function Toaster() {
  const { theme } = usePreferences();
  return (
    <Sonner position="bottom-right" theme={theme} richColors closeButton />
  );
}
