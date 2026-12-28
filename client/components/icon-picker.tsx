"use client";
import type { CSSProperties } from "react";
import { iconNames, icons, type IconName } from "@/lib/icons";
import { usePreferences } from "@/lib/preferences";
// Pilihan ikon bergambar; ikon terpilih memakai warna yang sedang dipilih.
export default function IconPicker({
  value,
  onChange,
  colorClass = "",
  color,
}: {
  value: IconName;
  onChange: (icon: IconName) => void;
  colorClass?: string;
  color?: string;
}) {
  const { tr, tx } = usePreferences();
  return (
    <fieldset className="picker">
      <legend>{tr("Pilih ikon", "Choose an icon")}</legend>
      {(Object.keys(icons) as IconName[]).map((key) => {
        const Icon = icons[key],
          active = key === value;
        return (
          <label key={key}>
            <input
              type="radio"
              name="icon"
              value={key}
              checked={active}
              onChange={() => onChange(key)}
            />
            <span
              className={
                "picker-preview " +
                (active ? colorClass + (color ? " tinted" : "") : "")
              }
              style={
                active && color
                  ? ({ "--event": color } as CSSProperties)
                  : undefined
              }
            >
              <Icon size={26} strokeWidth={1.5} />
            </span>
            {tx(iconNames[key])}
          </label>
        );
      })}
    </fieldset>
  );
}
