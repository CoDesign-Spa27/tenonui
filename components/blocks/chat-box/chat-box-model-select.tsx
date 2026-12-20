"use client"

import { Toolbar } from "@base-ui/react/toolbar"
import * as React from "react"

import { CheckBadge, ChevronsBadgeIcon } from "@/components/icons"
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSubContent,
  MenuSubmenu,
  MenuSubmenuTrigger,
  MenuTrigger,
} from "@/components/ui/menu"
import { selectBadgeClassName, selectTriggerClassName } from "@/components/ui/select"
import { cn } from "@/lib/utils"

import { WithTooltip } from "./chat-box-tooltip"
import { useChatBox, useChatBoxShortcut } from "./chat-box"

export type ChatBoxModelVariant = {
  value: string
  label: string
  description?: string
  /** Shown on the effort slider's detail cards when the slider follows the variants. */
  latency?: string
  cost?: string
  /** Share of the reasoning budget, 0 to 1. */
  budget?: number
}

export type ChatBoxModelOption = {
  value: string
  label: string
  description?: string
  icon?: React.ReactNode
  variants?: ChatBoxModelVariant[]
  /** The variant used when this model is picked; defaults to the first. */
  defaultVariant?: string
}

export type ChatBoxModelValue = { model: string; variant?: string }

type ChatBoxModelSelectProps = {
  options: ChatBoxModelOption[]
  value?: ChatBoxModelValue
  defaultValue?: ChatBoxModelValue
  onValueChange?: (value: ChatBoxModelValue) => void
  /** Shown above the models in the popup, e.g. "Models". */
  label?: string
  "aria-label"?: string
  /** Shown on hover and keyboard focus, e.g. "Choose a model". Leave out for none. */
  tooltip?: React.ReactNode
  /** Key that opens the menu with ⌘/Ctrl, e.g. "/". Shown in the tooltip. */
  shortcut?: string
  className?: string
}

function initialValue(options: ChatBoxModelOption[]): ChatBoxModelValue {
  const first = options[0]
  return {
    model: first?.value ?? "",
    variant: first?.defaultVariant ?? first?.variants?.[0]?.value,
  }
}

function ChatBoxModelSelect({
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  label,
  className,
  "aria-label": ariaLabel = "Model",
  tooltip,
  shortcut,
}: ChatBoxModelSelectProps) {
  const { disabled, setVariantLink, variantSliderMounted } = useChatBox()
  const [open, setOpen] = React.useState(false)
  useChatBoxShortcut(shortcut, () => setOpen(true))
  const [uncontrolled, setUncontrolled] = React.useState(
    () => defaultValue ?? initialValue(options)
  )
  const value = valueProp ?? uncontrolled

  const select = (next: ChatBoxModelValue) => {
    if (valueProp === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }

  const current = options.find((option) => option.value === value.model)
  const currentVariant = current?.variants?.find((variant) => variant.value === value.variant)

  // Publish the current model's variants so an effort slider can follow them.
  const selectRef = React.useRef(select)
  selectRef.current = select
  React.useLayoutEffect(() => {
    if (!current?.variants?.length) {
      setVariantLink(null)
      return
    }
    setVariantLink({
      variants: current.variants,
      variant: value.variant ?? current.defaultVariant ?? current.variants[0]?.value,
      select: (variant) => selectRef.current({ model: current.value, variant }),
    })
  }, [current, value.variant, setVariantLink])
  React.useEffect(() => () => setVariantLink(null), [setVariantLink])

  return (
    <Menu open={open} onOpenChange={setOpen}>
      <WithTooltip content={tooltip} shortcut={shortcut}>
        <Toolbar.Button
          render={<MenuTrigger />}
          disabled={disabled}
          aria-label={ariaLabel}
          data-slot="chat-box-model-select"
          className={cn(selectTriggerClassName, className)}
        >
          <span className="flex items-center gap-1">
            {current?.icon && (
              <span className="grid size-4.5 place-items-center [&>svg]:size-4">
                {current.icon}
              </span>
            )}
            <span className="whitespace-nowrap">{current?.label ?? value.model}</span>
            {/* The slider shows the variant when it follows the model. */}
            {currentVariant && !variantSliderMounted && (
              <span className="whitespace-nowrap text-fg-muted">{currentVariant.label}</span>
            )}
          </span>
          <ChevronsBadgeIcon className={cn("size-4", selectBadgeClassName)} />
        </Toolbar.Button>
      </WithTooltip>

      <MenuContent className="w-60">
        <MenuGroup>
          {label && <MenuGroupLabel>{label}</MenuGroupLabel>}
          {options.map((option) => {
            const selected = option.value === value.model
            const row = (
              <>
                {option.icon && (
                  <span className="grid size-4.5 shrink-0 place-items-center text-fg-muted [&>svg]:size-4">
                    {option.icon}
                  </span>
                )}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate">{option.label}</span>
                  {option.description && (
                    <span className="truncate text-caption text-fg-muted">
                      {option.description}
                    </span>
                  )}
                </span>
                {selected && <CheckBadge />}
              </>
            )

            if (!option.variants?.length) {
              return (
                <MenuItem
                  key={option.value}
                  data-selected={selected || undefined}
                  onClick={() => select({ model: option.value })}
                >
                  {row}
                </MenuItem>
              )
            }

            const variantValue = selected
              ? value.variant
              : (option.defaultVariant ?? option.variants[0]?.value)

            return (
              <MenuSubmenu key={option.value}>
                <MenuSubmenuTrigger data-selected={selected || undefined}>{row}</MenuSubmenuTrigger>
                <MenuSubContent className="w-52">
                  {/* No heading: the first variant lines up with the row that opened it. */}
                  <MenuGroup aria-label={`${option.label} variants`}>
                    <MenuRadioGroup
                      // Only the chosen model shows a checked variant.
                      value={selected ? variantValue : null}
                      onValueChange={(variant) =>
                        select({ model: option.value, variant: variant as string })
                      }
                    >
                      {option.variants.map((variant) => (
                        <MenuRadioItem
                          key={variant.value}
                          value={variant.value}
                          description={variant.description}
                          closeOnClick
                        >
                          {variant.label}
                        </MenuRadioItem>
                      ))}
                    </MenuRadioGroup>
                  </MenuGroup>
                </MenuSubContent>
              </MenuSubmenu>
            )
          })}
        </MenuGroup>
      </MenuContent>
    </Menu>
  )
}

export { ChatBoxModelSelect }
