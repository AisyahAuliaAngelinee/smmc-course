"use client";
import type { CSSProperties } from "react";
import { EVENT_COLOR } from "@/lib/events";
import { icons, type IconName } from "@/lib/icons";
import { usePreferences } from "@/lib/preferences";
const COLORS = [
  [EVENT_COLOR, { id: "Hijau", en: "Green" }],
  ["#2f6fb0", { id: "Biru", en: "Blue" }],
  ["#c9762f", { id: "Oranye", en: "Orange" }],
  ["#7a5bb5", { id: "Ungu", en: "Purple" }],
  ["#c2414d", { id: "Merah", en: "Red" }],
] as const;
export const tint = (color: string) => ({ "--event": color }) as CSSProperties;
// Warna siap pakai dan warna bebas, dengan pratinjau ikon terpilih.
export default function ColorPicker({
  value,
  onChange,
  icon,
  inherit,
}: {
  // Kosong berarti mengikuti warna induknya.
  value: string;
  onChange: (color: string) => void;
  icon: IconName;
  // Menambah pilihan untuk mengikuti warna induk.
  inherit?: { label: string; colorClass: string };
}) {
  const { tr, tx } = usePreferences();
  const Icon = icons[icon];
  const custom = !!value && !COLORS.some(([hex]) => hex === value);
  return (
    <fieldset className="picker">
      <legend>{tr("Pilih warna", "Choose a colour")}</legend>
      {inherit && (
        <label>
          <input
            type="radio"
            name="color"
            checked={!value}
            onChange={() => onChange("")}
          />
          <span className={"picker-preview " + inherit.colorClass}>
            <Icon size={26} strokeWidth={1.5} />
          </span>
          {inherit.label}
        </label>
      )}
      {COLORS.map(([hex, name]) => (
        <label key={hex}>
          <input
            type="radio"
            name="color"
            checked={value === hex}
            onChange={() => onChange(hex)}
          />
          <span className="picker-preview tinted" style={tint(hex)}>
            <Icon size={26} strokeWidth={1.5} />
          </span>
          {tx(name)}
        </label>
      ))}
      <label className={custom ? "chosen" : undefined}>
        <input
          type="color"
          value={value || EVENT_COLOR}
          onChange={(e) => onChange(e.target.value)}
        />
        <span
          className={"picker-preview " + (custom ? "tinted" : "rainbow")}
          style={custom ? tint(value) : undefined}
        >
          <Icon size={26} strokeWidth={1.5} />
        </span>
        {tr("Warna lain", "Custom")}
      </label>
    </fieldset>
  );
}
