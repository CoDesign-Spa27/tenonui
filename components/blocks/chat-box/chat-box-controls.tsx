"use client"

import { Slider } from "@base-ui/react/slider"
import { Toolbar } from "@base-ui/react/toolbar"
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  type Transition,
} from "motion/react"
import * as React from "react"

import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { slide } from "@/lib/motion"
import { cn } from "@/lib/utils"

import { WithTooltip } from "./chat-box-tooltip"
import { useChatBox } from "./chat-box"

export type ChatBoxOption = {
  value: string
  label: string
  description?: string
  icon?: React.ReactNode
}

type ChatBoxSelectProps = {
  options: ChatBoxOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Shown above the options in the popup, e.g. "Models". */
  label?: string
  /** Accessible name for the trigger, e.g. "Model". */
  "aria-label": string
  /** Shown on hover and keyboard focus, e.g. "Choose a model". Leave out for none. */
  tooltip?: React.ReactNode
  className?: string
}

function ChatBoxSelect({
  options,
  value,
  defaultValue,
  onValueChange,
  label,
  className,
  "aria-label": ariaLabel,
  tooltip,
}: ChatBoxSelectProps) {
  const { disabled } = useChatBox()
  const items = React.useMemo(
    () => Object.fromEntries(options.map((o) => [o.value, o.label])),
    [options]
  )
  const byValue = React.useMemo(() => new Map(options.map((o) => [o.value, o])), [options])

  return (
    <Select
      items={items}
      value={value}
      defaultValue={defaultValue ?? options[0]?.value}
      onValueChange={(next) => next != null && onValueChange?.(next as string)}
      disabled={disabled}
    >
      <WithTooltip content={tooltip}>
        <Toolbar.Button
          render={<SelectTrigger />}
          aria-label={ariaLabel}
          data-slot="chat-box-select"
          className={className}
        >
          <SelectValue>
            {(current: string) => {
              const option = byValue.get(current)
              return (
                <span className="flex items-center gap-1">
                  {option?.icon && (
                    <span className="grid size-4.5 place-items-center [&>svg]:size-4">
                      {option.icon}
                    </span>
                  )}
                  <span>{option?.label ?? current}</span>
                </span>
              )
            }}
          </SelectValue>
        </Toolbar.Button>
      </WithTooltip>
      <SelectContent>
        <SelectGroup>
          {label && <SelectGroupLabel>{label}</SelectGroupLabel>}
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} description={option.description}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

export type ChatBoxEffortLevel =
  | string
  | {
      label: string
      /** Expected wait, e.g. "~6s". Shown in the details drawer. */
      latency?: string
      /** Relative cost, e.g. "3x". Shown in the details drawer. */
      cost?: string
      /** Share of the reasoning budget, 0 to 1. Drives the dot meter. */
      budget?: number
    }

type EffortLevel = { label: string; latency?: string; cost?: string; budget: number }

type ChatBoxEffortContextValue = {
  levels: EffortLevel[]
  value: number
  setValue: (index: number) => void
  disabled: boolean
  rootRef: React.RefObject<HTMLDivElement | null>
}

const ChatBoxEffortContext = React.createContext<ChatBoxEffortContextValue | null>(null)

export function useChatBoxEffort() {
  const context = React.useContext(ChatBoxEffortContext)
  if (!context) throw new Error("Effort parts must be rendered inside <ChatBoxEffort>.")
  return context
}

type ChatBoxEffortProps = {
  levels?: ChatBoxEffortLevel[]
  value?: number
  defaultValue?: number
  onValueChange?: (index: number) => void
  className?: string
  /** Replaces the static grip, usually with <ChatBoxEffortDetails>. */
  children?: React.ReactNode
  followModel?: boolean
}

const defaultLevels: ChatBoxEffortLevel[] = ["Low", "Medium", "High"]

function ChatBoxEffort({
  levels: levelsProp = defaultLevels,
  value: valueProp,
  defaultValue = Math.floor(levelsProp.length / 2),
  onValueChange,
  className,
  children,
  followModel = true,
}: ChatBoxEffortProps) {
  const { disabled, variantLink, setVariantSliderMounted } = useChatBox()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const link = followModel ? variantLink : null

  // Tell the model chip the slider is showing the variant, so it is not shown twice.
  React.useLayoutEffect(() => {
    setVariantSliderMounted(Boolean(link))
    return () => setVariantSliderMounted(false)
  }, [link, setVariantSliderMounted])

  const source: ChatBoxEffortLevel[] = link ? link.variants : levelsProp
  const linkedIndex = link ? link.variants.findIndex((v) => v.value === link.variant) : -1
  const value = link ? Math.max(linkedIndex, 0) : (valueProp ?? uncontrolled)
  const max = source.length - 1

  const levels = React.useMemo(
    () =>
      source.map((level, index) => ({
        budget: (index + 1) / source.length,
        ...(typeof level === "string" ? { label: level } : level),
      })),
    [source]
  )

  const setValue = React.useCallback(
    (next: number) => {
      const clamped = Math.min(Math.max(next, 0), max)
      if (link) {
        const variant = link.variants[clamped]
        if (variant && variant.value !== link.variant) link.select(variant.value)
      } else if (valueProp === undefined) {
        setUncontrolled(clamped)
      }
      onValueChange?.(clamped)
    },
    [max, link, valueProp, onValueChange]
  )

  const context = React.useMemo(
    () => ({ levels, value, setValue, disabled, rootRef }),
    [levels, value, setValue, disabled]
  )

  const valueRef = React.useRef(value)
  valueRef.current = value
  const caret = (direction: -1 | 1) => ({
    "aria-hidden": true as const,
    "data-end": (direction === -1 ? value === 0 : value === max) || undefined,
    onPointerDown: (event: React.PointerEvent) => {
      if (event.button !== 0) return
      const start = { x: event.clientX, y: event.clientY, value: valueRef.current }
      window.addEventListener(
        "pointerup",
        (up) => {
          const moved = Math.hypot(up.clientX - start.x, up.clientY - start.y) > 3
          if (!moved && valueRef.current === start.value) setValue(start.value + direction)
        },
        { once: true }
      )
    },
    className:
      "grid h-full w-4 place-items-center text-fg-muted transition-colors duration-150 ease-out hover:text-fg data-end:text-fg/25",
  })

  return (
    <ChatBoxEffortContext.Provider value={context}>
      <Slider.Root
        ref={rootRef}
        data-slot="chat-box-effort"
        value={value}
        min={0}
        max={max}
        step={1}
        thumbAlignment="edge"
        disabled={disabled}
        onValueChange={(next) => setValue(next as number)}
        className={cn(
          "flex h-control-md w-[222px] shrink-0 items-center gap-0.5 rounded-control bg-surface shadow-elevation-sm @max-lg/chat-box:w-[164px]",
          "data-disabled:opacity-40",
          className
        )}
      >
        <div className="flex h-full w-[196px] shrink-0 items-center @max-lg/chat-box:w-[138px] rounded-control bg-linear-to-r from-track-from to-track-to p-1">
          <Slider.Control className="relative flex h-full w-full touch-none items-center select-none">
            <Slider.Track className="h-full w-full">
              <Slider.Thumb
                aria-label="Reasoning effort"
                getAriaValueText={(_, v) => levels[v]?.label ?? String(v)}
                render={(props, state) => <MotionThumb {...props} dragging={state.dragging} />}
                className={cn(
                  "flex h-full min-w-[76px] cursor-grab items-center justify-between rounded-[calc(var(--radius-control)-4px)] bg-surface-raised text-fg outline-none select-none data-dragging:cursor-grabbing",
                  "shadow-elevation-sm data-dragging:shadow-elevation-m",
                  "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-focus"
                )}
              >
                <span {...caret(-1)}>
                  <ChevronLeftIcon className="size-3" />
                </span>
                <EffortLabel
                  label={levels[value]?.label ?? ""}
                  sizes={levels.map((level) => level.label)}
                />
                <span {...caret(1)}>
                  <ChevronRightIcon className="size-3" />
                </span>
              </Slider.Thumb>
            </Slider.Track>
          </Slider.Control>
        </div>
        {children ?? (
          <span
            aria-hidden="true"
            data-slot="chat-box-effort-grip"
            className="grid size-4 shrink-0 place-items-center text-fg-subtle"
          >
            <EffortGripDots />
          </span>
        )}
      </Slider.Root>
    </ChatBoxEffortContext.Provider>
  )
}

const thumbSpring: Transition = { type: "spring", stiffness: 420, damping: 34, mass: 0.8 }
// While dragged: stiff and critically damped, so it trails the pointer by a frame
// or two and smooths out uneven pointer events without ever overshooting.
const dragSpring: Transition = { type: "spring", stiffness: 1400, damping: 75, mass: 0.6 }

type MotionThumbProps = React.ComponentProps<"div"> & { dragging: boolean }

function MotionThumb({ style, dragging, ...props }: MotionThumbProps) {
  const reduceMotion = useReducedMotion()
  const { insetInlineStart, ...rest } = (style ?? {}) as React.CSSProperties
  const position = String(
    (style as Record<string, unknown> | undefined)?.["--position"] ?? insetInlineStart ?? "0%"
  )
  // Base UI hides the thumb until it has measured the control. The first real
  // position is a jump, never an animation.
  const measured = rest.visibility !== "hidden"
  const placed = React.useRef(false)
  // Starts as var(--position) so Base UI's pre-hydration script, which writes
  // --position straight onto the element, places it before React runs.
  const left = useMotionValue("var(--position)")

  React.useLayoutEffect(() => {
    if (!measured) return
    if (!placed.current || reduceMotion) {
      placed.current = true
      left.jump(position)
      return
    }
    const controls = animate(left, position, dragging ? dragSpring : thumbSpring)
    return () => controls.stop()
  }, [position, measured, dragging, reduceMotion, left])

  return (
    <motion.div
      {...(props as React.ComponentProps<typeof motion.div>)}
      // No scale while dragging: Base UI measures the thumb's rendered size,
      // so scaling it would nudge the computed position.
      style={{ ...rest, left }}
    />
  )
}

function EffortLabel({ label, sizes }: { label: string; sizes: string[] }) {
  const reduceMotion = useReducedMotion()
  return (
    <span className="relative grid flex-1 place-items-center overflow-hidden text-caption font-medium whitespace-nowrap">
      {/* Every label sits invisibly in the same cell, so the thumb is as wide as
          the longest one and never changes width while sliding. */}
      {sizes.map((size) => (
        <span key={size} aria-hidden="true" className="invisible col-start-1 row-start-1">
          {size}
        </span>
      ))}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={label}
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, filter: "blur(2px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, filter: "blur(2px)" }}
          transition={slide}
          className="col-start-1 row-start-1"
        >
          {label}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function EffortGripDots() {
  return (
    <span className="grid size-4 grid-cols-3 place-items-center">
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className="size-[2.5px] rounded-full bg-current" />
      ))}
    </span>
  )
}

export { ChatBoxEffort, ChatBoxSelect, EffortGripDots }
