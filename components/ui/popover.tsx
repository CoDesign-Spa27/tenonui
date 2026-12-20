"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

import { cn } from "@/lib/utils"

const Popover = PopoverPrimitive.Root

function PopoverTrigger(props: PopoverPrimitive.Trigger.Props) {
  return (
    <PopoverPrimitive.Trigger
      {...(props.render ? {} : { "data-slot": "popover-trigger" })}
      {...props}
    />
  )
}

function PopoverContent({
  className,
  side = "top",
  align = "start",
  sideOffset = 8,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<PopoverPrimitive.Positioner.Props, "side" | "align" | "sideOffset">) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="z-50"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            "flex w-64 max-w-(--available-width) origin-(--transform-origin) flex-col overflow-hidden rounded-control bg-surface-raised text-fg shadow-overlay outline-none",
            "transition-[opacity,scale,translate] duration-200 ease-out",
            "data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:scale-[0.97] data-ending-style:opacity-0",
            "data-[side=top]:data-starting-style:translate-y-1 data-[side=bottom]:data-starting-style:-translate-y-1",
            "motion-reduce:transition-none",
            className
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex h-7 min-w-0 shrink-0 items-center gap-2 px-2 text-small", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("min-w-0 flex-1 truncate text-small font-normal text-fg", className)}
      {...props}
    />
  )
}

/** The popover's body, the same as a card's: a hairline under the header, 12px in. */
function PopoverBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-body"
      className={cn(
        "flex min-w-0 flex-col gap-2 p-3 [[data-slot=popover-header]+&]:border-t [[data-slot=popover-header]+&]:border-border",
        className
      )}
      {...props}
    />
  )
}

function PopoverDescription({ className, ...props }: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("text-small leading-5 text-fg-muted", className)}
      {...props}
    />
  )
}

const PopoverClose = PopoverPrimitive.Close

export {
  Popover,
  PopoverBody,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
