"use client"

import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import * as React from "react"

import { CheckBadge, ChevronRightIcon } from "@/components/icons"
import { cn } from "@/lib/utils"

const Menu = MenuPrimitive.Root
const MenuGroup = MenuPrimitive.Group
const MenuRadioGroup = MenuPrimitive.RadioGroup
const MenuSubmenu = MenuPrimitive.SubmenuRoot

function MenuTrigger(props: MenuPrimitive.Trigger.Props) {
  return (
    <MenuPrimitive.Trigger {...(props.render ? {} : { "data-slot": "menu-trigger" })} {...props} />
  )
}

function MenuContent({
  className,
  side = "top",
  align = "start",
  sideOffset = 8,
  alignOffset = 0,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<MenuPrimitive.Positioner.Props, "side" | "align" | "sideOffset" | "alignOffset">) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className="z-50 outline-none"
      >
        <MenuPrimitive.Popup
          data-slot="menu-content"
          className={cn(
            "max-h-(--available-height) min-w-(--anchor-width) w-52 origin-(--transform-origin) overflow-y-auto rounded-control bg-surface-raised p-1 text-fg shadow-overlay outline-none",
            "transition-[opacity,scale,translate] duration-200 ease-out",
            "data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:scale-[0.97] data-ending-style:opacity-0",
            "data-[side=top]:data-starting-style:translate-y-1 data-[side=bottom]:data-starting-style:-translate-y-1",
            "data-[side=inline-end]:data-starting-style:-translate-x-1 data-[side=right]:data-starting-style:-translate-x-1",
            "data-[side=inline-start]:data-starting-style:translate-x-1 data-[side=left]:data-starting-style:translate-x-1",
            "motion-reduce:transition-none",
            className
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

function MenuSubContent({
  side = "inline-end",
  align = "start",
  sideOffset = 6,
  alignOffset = -4,
  ...props
}: React.ComponentProps<typeof MenuContent>) {
  return (
    <MenuContent
      data-slot="menu-sub-content"
      side={side}
      align={align}
      sideOffset={sideOffset}
      alignOffset={alignOffset}
      {...props}
    />
  )
}

const itemClassName = [
  // Concentric with the popup: control minus its 4px padding.
  "flex cursor-default items-center gap-2 min-h-7 rounded-[calc(var(--radius-control)-4px)] px-2 py-1 text-small text-fg outline-none select-none",
  // A highlight lifts off the popup in either theme: a touch of the text colour over it.
  "data-highlighted:bg-fg/6 data-disabled:opacity-40",
  "[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-fg-muted",
]

function MenuItem({ className, ...props }: MenuPrimitive.Item.Props) {
  return (
    <MenuPrimitive.Item data-slot="menu-item" className={cn(itemClassName, className)} {...props} />
  )
}

function MenuSubmenuTrigger({ className, children, ...props }: MenuPrimitive.SubmenuTrigger.Props) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="menu-submenu-trigger"
      className={cn(itemClassName, "data-popup-open:bg-fg/6", className)}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ms-auto size-3.5 text-fg-subtle" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

function MenuRadioItem({
  className,
  children,
  description,
  ...props
}: MenuPrimitive.RadioItem.Props & { description?: React.ReactNode }) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="menu-radio-item"
      className={cn(itemClassName, className)}
      {...props}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{children}</span>
        {description && <span className="truncate text-caption text-fg-muted">{description}</span>}
      </div>
      <MenuPrimitive.RadioItemIndicator render={<CheckBadge />} />
    </MenuPrimitive.RadioItem>
  )
}

function MenuGroupLabel({ className, ...props }: MenuPrimitive.GroupLabel.Props) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="menu-group-label"
      className={cn("px-2 pt-1.5 pb-1 text-caption text-fg-muted", className)}
      {...props}
    />
  )
}

function MenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Separator>) {
  return (
    <MenuPrimitive.Separator
      data-slot="menu-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

export {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSubContent,
  MenuSubmenu,
  MenuSubmenuTrigger,
  MenuTrigger,
}
