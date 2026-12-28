"use client";
import * as C from "@animate-ui/react/primitives/radix-ui/checkbox";
import { Check, Minus } from "lucide-react";
import type { ComponentProps } from "react";
// shadcn/ui Checkbox dengan animasi Animate UI.
export function Checkbox({
  className = "",
  ...props
}: ComponentProps<typeof C.Root>) {
  return (
    <C.Root className={"checkbox " + className} {...props}>
      <C.CheckboxIndicator className="checkbox-indicator">
        {props.checked === "indeterminate" ? (
          <Minus size={14} strokeWidth={3} />
        ) : (
          <Check size={14} strokeWidth={3} />
        )}
      </C.CheckboxIndicator>
    </C.Root>
  );
}
