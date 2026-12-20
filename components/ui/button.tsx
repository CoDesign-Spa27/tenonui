"use client"

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap select-none",
    "rounded-button text-body outline-none",
    "transition-[background-color,border-color,color,box-shadow,scale] duration-150 ease-out",
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
    "active:scale-[0.97] motion-reduce:active:scale-100",
    "data-disabled:pointer-events-none data-disabled:opacity-40",
  ],
  {
    variants: {
      variant: {
        primary: "button-primary",
        secondary: "bg-surface text-fg shadow-elevation-sm hover:bg-panel",
        ghost: "text-fg-muted hover:bg-surface-sunken hover:text-fg",
        danger: "bg-surface text-state-error shadow-elevation-sm hover:bg-state-error/8",
      },
      size: {
        sm: "h-6 px-2 text-small",
        md: "h-control-md px-2.5 text-small",
        icon: "size-control-md",
        "icon-lg": "size-control-lg rounded-full",
      },
    },
    defaultVariants: { variant: "secondary", size: "md" },
  }
)

type ButtonProps = ButtonPrimitive.Props & VariantProps<typeof buttonVariants>

function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant ?? "secondary"}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Button, buttonVariants, type ButtonProps }
