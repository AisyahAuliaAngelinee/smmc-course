"use client";
import type { ComponentProps } from "react";
import { DayPicker } from "react-day-picker";
import { enUS, id } from "react-day-picker/locale";
import { usePreferences } from "@/lib/preferences";
// shadcn/ui Calendar (React DayPicker) dengan minggu dimulai hari Senin.
export function Calendar(props: ComponentProps<typeof DayPicker>) {
  const { lang } = usePreferences();
  return (
    <DayPicker locale={lang === "en" ? enUS : id} weekStartsOn={1} {...props} />
  );
}
