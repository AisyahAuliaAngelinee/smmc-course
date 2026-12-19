"use client";
import { Button as AnimatedButton } from "@animate-ui/react/primitives/buttons/button";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
// shadcn/ui variant API with SMMC CSS tokens and Animate UI's accessible primitive.
export const buttonVariants = cva("button", {
  variants: {
    variant: {
      default: "",
      outline: "secondary",
      secondary: "secondary",
      ghost: "ghost",
    },
    size: { default: "", sm: "button-sm", icon: "button-icon" },
  },
  defaultVariants: { variant: "default", size: "default" },
});
export function Button({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof AnimatedButton> &
  VariantProps<typeof buttonVariants>) {
  return (
    <AnimatedButton
      data-slot="button"
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  );
}
