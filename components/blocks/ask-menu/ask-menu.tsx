"use client"

import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu"
import * as React from "react"

import { SparkIcon } from "@/components/icons"
import { Kbd } from "@/components/ui/kbd"
import {
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSubContent,
  MenuSubmenu,
  MenuSubmenuTrigger,
} from "@/components/ui/menu"
import { Meta, MetaDivider } from "@/components/ui/meta"
import { cn } from "@/lib/utils"

/** What the menu was opened on: the text selected inside the trigger, and where it's from. */
type AskMenuTarget = {
  selection: string
  source?: string
}

type AskMenuState = {
  target: AskMenuTarget
  setSelection: (selection: string) => void
  close: () => void
  onAsk?: (prompt: string, target: AskMenuTarget) => void
  hint: string | null
  setHint: (hint: string | null) => void
  inputRef: React.RefObject<HTMLInputElement | null>
}

const AskMenuContext = React.createContext<AskMenuState | null>(null)

function useAskMenu() {
  const state = React.useContext(AskMenuContext)
  if (!state) throw new Error("AskMenu parts must be used inside <AskMenu>.")
  return state
}

/** The target the menu was opened on, for building your own parts. */
function useAskMenuTarget() {
  return useAskMenu().target
}

type AskMenuProps = Omit<ContextMenuPrimitive.Root.Props, "onItemHighlighted"> & {
  /** Where the target is from, shown under the selection, such as auth.ts · 42–58. */
  source?: string
  /** Called with what was typed in the ask field and the target, when Enter is pressed. */
  onAsk?: (prompt: string, target: AskMenuTarget) => void
}

function AskMenu({
  source,
  onAsk,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
  ...props
}: AskMenuProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen)
  const open = openProp ?? uncontrolled
  const [selection, setSelection] = React.useState("")
  // The prompt of the highlighted item, shown in the footer so you see what will be sent.
  const [hint, setHint] = React.useState<string | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const setOpen = React.useCallback(
    (next: boolean, details?: ContextMenuPrimitive.Root.ChangeEventDetails) => {
      setUncontrolled(next)
      if (!next) setHint(null)
      onOpenChange?.(next, details as ContextMenuPrimitive.Root.ChangeEventDetails)
    },
    [onOpenChange]
  )

  const target = React.useMemo(() => ({ selection, source }), [selection, source])
  const state = React.useMemo<AskMenuState>(
    () => ({ target, setSelection, close: () => setOpen(false), onAsk, hint, setHint, inputRef }),
    [target, setOpen, onAsk, hint]
  )

  return (
    <AskMenuContext.Provider value={state}>
      <ContextMenuPrimitive.Root
        open={open}
        onOpenChange={setOpen}
        onItemHighlighted={(item) => setHint(item?.dataset.prompt ?? null)}
        {...props}
      >
        {children}
      </ContextMenuPrimitive.Root>
    </AskMenuContext.Provider>
  )
}

/** The area that opens the menu on right-click or long press. It reads the selection inside it. */
function AskMenuTrigger({
  className,
  onContextMenu,
  ...props
}: ContextMenuPrimitive.Trigger.Props) {
  const { setSelection } = useAskMenu()
  return (
    <ContextMenuPrimitive.Trigger
      data-slot="ask-menu-trigger"
      className={className}
      onContextMenu={(event) => {
        const range = window.getSelection()
        const inside = range && !range.isCollapsed && event.currentTarget.contains(range.anchorNode)
        setSelection(inside ? range.toString().trim() : "")
        onContextMenu?.(event)
      }}
      {...props}
    />
  )
}

function AskMenuContent({ className, children, ...props }: ContextMenuPrimitive.Popup.Props) {
  const { inputRef } = useAskMenu()
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner className="z-50 outline-none">
        <ContextMenuPrimitive.Popup
          data-slot="ask-menu-content"
          className={cn(
            "flex max-h-(--available-height) w-72 origin-(--transform-origin) flex-col overflow-hidden rounded-control bg-surface-raised text-fg shadow-overlay outline-none",
            "transition-[opacity,scale] duration-150 ease-out data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:scale-[0.97] data-ending-style:opacity-0 motion-reduce:transition-none",
            className
          )}
          onKeyDown={(event) => {
            // Typing goes to the ask field rather than jumping between items by letter.
            const input = inputRef.current
            const printable = event.key.length === 1 && !event.metaKey && !event.ctrlKey
            if (input && printable && event.target !== input) {
              event.preventBaseUIHandler()
              input.focus()
            }
          }}
          {...props}
        >
          {children}
        </ContextMenuPrimitive.Popup>
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  )
}

/** What the menu acts on: the selected text, quoted, and where it's from. Hidden when empty. */
function AskMenuTargetPreview({ className, ...props }: React.ComponentProps<"div">) {
  const { target } = useAskMenu()
  if (!target.selection && !target.source) return null
  return (
    <div
      data-slot="ask-menu-target"
      className={cn("flex flex-col gap-1 px-3 pt-3 pb-2", className)}
      {...props}
    >
      {target.selection && (
        <p className="line-clamp-2 border-s-2 border-brand/60 ps-2 font-mono text-caption leading-relaxed text-fg">
          {target.selection}
        </p>
      )}
      <p className="flex items-center gap-1.5 text-caption text-fg-subtle">
        {target.source && <Meta>{target.source}</Meta>}
        {target.selection && target.source && <MetaDivider />}
        {target.selection && (
          <span className="shrink-0 tabular-nums">
            {target.selection.length} {target.selection.length === 1 ? "character" : "characters"}
          </span>
        )}
      </p>
    </div>
  )
}

/** A field to ask the agent anything about the target. Enter sends it and closes the menu. */
function AskMenuAsk({
  className,
  placeholder = "Ask about this…",
  ...props
}: Omit<React.ComponentProps<"input">, "onKeyDown">) {
  const { inputRef, onAsk, target, close, setHint } = useAskMenu()
  const [value, setValue] = React.useState("")

  return (
    <div
      data-slot="ask-menu-ask"
      className={cn(
        "mx-1 mt-1 flex h-9 items-center gap-2 rounded-[calc(var(--radius-control)-4px)] bg-surface-sunken ps-2.5 pe-1.5",
        "focus-within:bg-surface focus-within:shadow-elevation-sm",
        className
      )}
    >
      <SparkIcon aria-hidden className="size-4 shrink-0 text-brand" />
      <input
        ref={inputRef}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        // While typing, Enter sends what's typed, so the footer stops showing an item's prompt.
        onFocus={() => setHint(null)}
        aria-label={placeholder.replace("…", "")}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-small text-fg outline-none placeholder:text-fg-subtle"
        onKeyDown={(event) => {
          // The arrows and Escape still drive the menu; every other key is the field's.
          if (["ArrowDown", "ArrowUp", "Escape", "Tab"].includes(event.key)) return
          event.stopPropagation()
          if (event.key === "Enter" && value.trim()) {
            event.preventDefault()
            onAsk?.(value.trim(), target)
            setValue("")
            close()
          }
        }}
        {...props}
      />
      <Kbd
        aria-hidden
        className={cn(
          "text-fg-subtle transition-opacity duration-150 ease-out",
          value.trim() ? "opacity-100" : "opacity-0"
        )}
      >
        ↵
      </Kbd>
    </div>
  )
}

/** The scrolling list of groups and items under the ask field. */
function AskMenuList({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="ask-menu-list"
      className={cn("min-h-0 flex-1 overflow-y-auto p-1", className)}
      {...props}
    />
  )
}

type AskMenuItemProps = Omit<React.ComponentProps<typeof MenuItem>, "onClick"> & {
  icon?: React.ReactNode
  /** Shown at the end of the row, such as ⌘E. Display only: bind the key yourself. */
  shortcut?: string
  /** What the agent will be asked, shown in the footer while the item is highlighted. */
  prompt?: string
  /** Called with the target when the item is chosen. */
  onAction?: (target: AskMenuTarget) => void
  onClick?: React.ComponentProps<typeof MenuItem>["onClick"]
}

function AskMenuItem({
  className,
  icon,
  shortcut,
  prompt,
  onAction,
  onClick,
  children,
  ...props
}: AskMenuItemProps) {
  const { target } = useAskMenu()
  return (
    <MenuItem
      data-slot="ask-menu-item"
      data-prompt={prompt}
      data-agent={prompt ? "" : undefined}
      className={cn("group/item", className)}
      onClick={(event) => {
        onAction?.(target)
        onClick?.(event)
      }}
      {...props}
    >
      {icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {shortcut && (
        <Kbd className="text-fg-subtle group-data-highlighted/item:text-fg-muted">{shortcut}</Kbd>
      )}
    </MenuItem>
  )
}

function AskMenuFooter({ className, children, ...props }: React.ComponentProps<"div">) {
  const { hint } = useAskMenu()
  return (
    <div
      data-slot="ask-menu-footer"
      aria-live="polite"
      className={cn(
        "flex min-h-9 items-center gap-2 bg-surface-sunken/60 px-3 py-2 text-caption text-fg-muted",
        className
      )}
      {...props}
    >
      {hint ? (
        <>
          <SparkIcon aria-hidden className="size-3.5 shrink-0 text-brand" />
          <span className="line-clamp-2">{hint}</span>
        </>
      ) : (
        (children ?? (
          <span>
            Type to ask, <Kbd className="text-fg-subtle">↵</Kbd> to send
          </span>
        ))
      )}
    </div>
  )
}

const AskMenuGroup = MenuGroup
const AskMenuLabel = MenuGroupLabel
const AskMenuSeparator = MenuSeparator
const AskMenuSub = MenuSubmenu
const AskMenuSubTrigger = MenuSubmenuTrigger
const AskMenuSubContent = MenuSubContent
const AskMenuRadioGroup = MenuRadioGroup
const AskMenuRadioItem = MenuRadioItem

export {
  AskMenu,
  AskMenuAsk,
  AskMenuContent,
  AskMenuFooter,
  AskMenuGroup,
  AskMenuItem,
  AskMenuLabel,
  AskMenuList,
  AskMenuRadioGroup,
  AskMenuRadioItem,
  AskMenuSeparator,
  AskMenuSub,
  AskMenuSubContent,
  AskMenuSubTrigger,
  AskMenuTargetPreview,
  AskMenuTrigger,
  useAskMenuTarget,
  type AskMenuItemProps,
  type AskMenuProps,
  type AskMenuTarget,
}
