"use client"

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

import { cn } from "@/lib/utils"

/** Wrap a region once so neighbouring tooltips open instantly after the first. */
function TooltipProvider({
  delay = 500,
  closeDelay = 0,
  ...props
}: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider delay={delay} closeDelay={closeDelay} {...props} />
}

const Tooltip = TooltipPrimitive.Root

function TooltipTrigger(props: TooltipPrimitive.Trigger.Props) {
  return (
    <TooltipPrimitive.Trigger
      {...(props.render ? {} : { "data-slot": "tooltip-trigger" })}
      {...props}
    />
  )
}

function TooltipContent({
  className,
  side = "top",
  align = "center",
  sideOffset = 8,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, "side" | "align" | "sideOffset">) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="z-50"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "inline-flex origin-(--transform-origin) items-center gap-1.5 rounded-inner bg-fg px-1.5 py-1 text-caption text-canvas shadow-overlay",
            // Concentric with a trailing <Kbd>: same 3px inset on the end as top and bottom.
            "has-[>kbd:last-child]:pe-[3px] [&>kbd]:rounded-[calc(var(--radius-inner)-3px)]",
            "transition-[opacity,scale] duration-150 ease-out",
            "data-starting-style:scale-[0.96] data-starting-style:opacity-0 data-ending-style:opacity-0",
            "data-instant:transition-none motion-reduce:transition-none",
            className
          )}
          {...props}
        />
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger }
