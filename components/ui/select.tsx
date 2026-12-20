"use client"

import { Select as SelectPrimitive } from "@base-ui/react/select"
import * as React from "react"

import { CheckBadge, ChevronsBadgeIcon } from "@/components/icons"
import { cn } from "@/lib/utils"

const Select = SelectPrimitive.Root
/** Required around a SelectGroupLabel: Base UI ties the label to its group. */
const SelectGroup = SelectPrimitive.Group

/** The chip look, shared with menu-based pickers so every chip trigger matches. */
const selectTriggerClassName = [
  "group/select inline-flex h-control-md shrink-0 items-center gap-1 rounded-control bg-surface p-1 ps-1.5 shadow-elevation-sm text-small text-fg outline-none select-none",
  "transition-[box-shadow,background-color] duration-150 ease-out",
  // Every state keeps the hairline, so the chip never melts into a sunken tray.
  "hover:bg-panel",
  // Neutral states only: no brand colour and no ring, open or focused.
  "focus-visible:bg-panel data-popup-open:bg-panel",
  "data-disabled:pointer-events-none data-disabled:opacity-40",
]

/** The chevrons badge at the end of a chip; it turns with the popup's open state. */
const selectBadgeClassName =
  "text-fg-subtle transition-[color,rotate] duration-200 ease-out group-hover/select:text-fg-muted group-data-popup-open/select:rotate-180 group-data-popup-open/select:text-fg-muted"

function SelectTrigger({
  className,
  children,
  showBadge = true,
  ...props
}: SelectPrimitive.Trigger.Props & { showBadge?: boolean }) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(selectTriggerClassName, className)}
      {...props}
    >
      {children}
      {showBadge && (
        <SelectPrimitive.Icon data-slot="select-badge" className={selectBadgeClassName}>
          <ChevronsBadgeIcon className="size-4" />
        </SelectPrimitive.Icon>
      )}
    </SelectPrimitive.Trigger>
  )
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("whitespace-nowrap", className)}
      {...props}
    />
  )
}

function SelectContent({
  className,
  children,
  side = "top",
  align = "start",
  sideOffset = 8,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<SelectPrimitive.Positioner.Props, "side" | "align" | "sideOffset">) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignItemWithTrigger={false}
        className="z-50 outline-none"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(
            "max-h-(--available-height) min-w-(--anchor-width) w-56 origin-(--transform-origin) overflow-y-auto rounded-control bg-surface-raised p-1 text-fg shadow-overlay outline-none",
            "transition-[opacity,scale,translate] duration-200 ease-out",
            "data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:scale-[0.97] data-ending-style:opacity-0",
            "data-[side=top]:data-starting-style:translate-y-1 data-[side=bottom]:data-starting-style:-translate-y-1",
            "motion-reduce:transition-none",
            className
          )}
          {...props}
        >
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectGroupLabel({ className, ...props }: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-group-label"
      className={cn("px-2 pt-1.5 pb-1 text-caption text-fg-muted", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  description,
  ...props
}: SelectPrimitive.Item.Props & { description?: React.ReactNode }) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        // Concentric with the popup: control minus its 4px padding.
        "flex cursor-default items-center gap-2 min-h-7 rounded-[calc(var(--radius-control)-4px)] px-2 py-1 outline-none select-none",
        // A highlight lifts off the popup in either theme: a touch of the text colour over it.
        "data-highlighted:bg-fg/6 data-disabled:opacity-40",
        className
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <SelectPrimitive.ItemText className="truncate text-small text-fg">
          {children}
        </SelectPrimitive.ItemText>
        {description && <span className="truncate text-caption text-fg-muted">{description}</span>}
      </div>
      <SelectPrimitive.ItemIndicator render={<CheckBadge />} />
    </SelectPrimitive.Item>
  )
}

export {
  Select,
  selectBadgeClassName,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectTrigger,
  selectTriggerClassName,
  SelectValue,
}
