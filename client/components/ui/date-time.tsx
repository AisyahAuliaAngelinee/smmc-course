"use client";
import * as P from "@animate-ui/react/primitives/radix-ui/popover";
import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { Calendar } from "./calendar";
import { Select } from "./select";
import { fromIso, iso, range, today } from "@/lib/dates";
import { usePreferences } from "@/lib/preferences";
const HOURS = range(24),
  MINUTES = range(60);
// shadcn/ui Date Picker dengan animasi Animate UI; nilainya YYYY-MM-DD.
export function DatePicker({
  name,
  label,
  defaultValue = "",
}: {
  name: string;
  label: string;
  defaultValue?: string;
}) {
  const { tr, locale } = usePreferences();
  const [value, setValue] = useState(defaultValue),
    [open, setOpen] = useState(false);
  const first = fromIso(today());
  return (
    <div className="field">
      <span>{label}</span>
      <P.Root open={open} onOpenChange={setOpen}>
        <P.PopoverTrigger className="select-trigger" type="button">
          <span className={value ? undefined : "placeholder"}>
            <span className="sr-only">{label}: </span>
            {value
              ? fromIso(value).toLocaleDateString(locale, {
                  weekday: "short",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : tr("Pilih tanggal", "Pick a date")}
          </span>
          <CalendarDays size={16} />
        </P.PopoverTrigger>
        <P.PopoverPortal>
          <P.PopoverContent
            className="popover date-popover"
            align="start"
            sideOffset={6}
          >
            <Calendar
              mode="single"
              required
              autoFocus
              selected={value ? fromIso(value) : undefined}
              defaultMonth={value ? fromIso(value) : first}
              startMonth={first}
              disabled={{ before: first }}
              onSelect={(date: Date) => {
                setValue(iso(date));
                setOpen(false);
              }}
            />
          </P.PopoverContent>
        </P.PopoverPortal>
      </P.Root>
      <input type="hidden" name={name} value={value} />
    </div>
  );
}
// Jam dan menit terpisah agar menitnya bebas dipilih; terkirim sebagai `hour` dan `minute`.
export function TimePicker({
  label,
  defaultValue = "19:00",
}: {
  label: string;
  defaultValue?: string;
}) {
  const { tr } = usePreferences();
  const [hour, minute] = defaultValue.split(":");
  return (
    <div className="field">
      <span>{label}</span>
      <div className="time-picker">
        <Select
          name="hour"
          label={tr("Jam", "Hour")}
          defaultValue={hour}
          options={HOURS}
        />
        <b aria-hidden="true">:</b>
        <Select
          name="minute"
          label={tr("Menit", "Minute")}
          defaultValue={minute}
          options={MINUTES}
        />
      </div>
    </div>
  );
}
