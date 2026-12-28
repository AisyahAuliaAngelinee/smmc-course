"use client";
import * as S from "@animate-ui/react/primitives/radix-ui/select";
import { Check, ChevronDown } from "lucide-react";
// shadcn/ui Select dengan animasi Animate UI. Nilainya ikut terkirim lewat FormData.
export function Select({
  name,
  options,
  defaultValue,
  label,
}: {
  name: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
  // Untuk pembaca layar bila tidak berada di dalam <label>.
  label?: string;
}) {
  // Seperti select bawaan browser: pilihan pertama dipakai bila nilai awal tidak ada.
  const initial = options.some((o) => o.value === defaultValue)
    ? defaultValue
    : options[0]?.value;
  return (
    <S.Root name={name} defaultValue={initial}>
      <S.SelectTrigger className="select-trigger" aria-label={label}>
        <S.SelectValue />
        <S.SelectIcon asChild>
          <ChevronDown size={16} />
        </S.SelectIcon>
      </S.SelectTrigger>
      <S.SelectPortal>
        <S.SelectContent
          className="popover select-content"
          position="popper"
          sideOffset={6}
        >
          <S.SelectViewport>
            {options.map((o) => (
              <S.SelectItem
                className="popover-item"
                key={o.value}
                value={o.value}
              >
                <S.SelectItemText>{o.label}</S.SelectItemText>
                <S.SelectItemIndicator className="popover-check">
                  <Check size={14} />
                </S.SelectItemIndicator>
              </S.SelectItem>
            ))}
          </S.SelectViewport>
        </S.SelectContent>
      </S.SelectPortal>
    </S.Root>
  );
}
