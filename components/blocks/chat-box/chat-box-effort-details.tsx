"use client"

import { Popover } from "@base-ui/react/popover"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { Toolbar } from "@base-ui/react/toolbar"
import { LayoutGroup, motion, useReducedMotion } from "motion/react"
import * as React from "react"

import { Switch } from "@/components/ui/switch"
import { slide } from "@/lib/motion"
import { cn } from "@/lib/utils"

import { WithTooltip } from "./chat-box-tooltip"
import { EffortGripDots, useChatBoxEffort } from "./chat-box-controls"

type ChatBoxEffortDetailsProps = Omit<Popover.Popup.Props, "children"> & {
  children?: React.ReactNode
  "aria-label"?: string
  /** Shown on hover and keyboard focus, e.g. "Model details". Leave out for none. */
  tooltip?: React.ReactNode
}

function ChatBoxEffortDetails({
  className,
  children,
  "aria-label": ariaLabel = "Model details",
  tooltip,
  ...props
}: ChatBoxEffortDetailsProps) {
  const { rootRef, disabled } = useChatBoxEffort()

  return (
    <Popover.Root>
      <WithTooltip content={tooltip}>
        <Toolbar.Button
          render={<Popover.Trigger />}
          aria-label={ariaLabel}
          disabled={disabled}
          data-slot="chat-box-effort-details-trigger"
          // The slider would otherwise read a press on the grip as a track click.
          onPointerDown={(event) => event.stopPropagation()}
          className={cn(
            // Concentric: 2px inset on every side, so control - 2px.
            "me-0.5 grid h-6 w-5 shrink-0 cursor-pointer place-items-center rounded-[calc(var(--radius-control)-2px)] text-fg-subtle outline-none",
            "transition-[color,background-color] duration-150 ease-out",
            "hover:bg-surface-sunken hover:text-fg-muted focus-visible:bg-surface-sunken focus-visible:text-fg-muted",
            "data-popup-open:bg-surface-sunken data-popup-open:text-fg"
          )}
        >
          <EffortGripDots />
        </Toolbar.Button>
      </WithTooltip>
      <Popover.Portal>
        <Popover.Positioner
          anchor={rootRef}
          side="top"
          align="start"
          sideOffset={10}
          collisionPadding={12}
          className="z-50"
        >
          <Popover.Popup
            data-slot="chat-box-effort-details"
            className={cn(
              "flex w-[312px] max-w-(--available-width) flex-col overflow-hidden rounded-control bg-surface-raised text-fg shadow-overlay outline-none",
              "divide-y divide-border",
              // Unrolls from the edge nearest the slider.
              "[clip-path:inset(0_0_0_0_round_var(--radius-control))]",
              "transition-[clip-path,opacity,translate] duration-200 ease-out",
              "data-[side=top]:data-starting-style:[clip-path:inset(100%_0_0_0_round_var(--radius-control))]",
              "data-[side=bottom]:data-starting-style:[clip-path:inset(0_0_100%_0_round_var(--radius-control))]",
              "data-starting-style:translate-y-1.5 data-starting-style:opacity-0",
              "data-ending-style:opacity-0 data-ending-style:duration-150",
              "motion-reduce:transition-opacity",
              className
            )}
            {...props}
          >
            {children}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

type ChatBoxEffortDetailsHeaderProps = Omit<React.ComponentProps<"div">, "title"> & {
  icon?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
}

function ChatBoxEffortDetailsHeader({
  className,
  icon,
  title,
  description,
  ...props
}: ChatBoxEffortDetailsHeaderProps) {
  return (
    <div
      data-slot="chat-box-effort-details-header"
      className={cn("flex items-start gap-2.5 p-3", className)}
      {...props}
    >
      {icon && (
        <span className="grid size-7 shrink-0 place-items-center rounded-control bg-surface text-fg shadow-elevation-sm [&>svg]:size-4">
          {icon}
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <Popover.Title className="truncate text-small font-medium text-fg">{title}</Popover.Title>
        {description && (
          <Popover.Description className="truncate text-caption text-fg-muted">
            {description}
          </Popover.Description>
        )}
      </div>
    </div>
  )
}

const METER_COLS = 6
const METER_ROWS = 2

function DotMeter({ budget, active }: { budget: number; active: boolean }) {
  const total = METER_COLS * METER_ROWS
  const lit = Math.max(1, Math.round(budget * total))
  return (
    <svg
      viewBox={`0 0 ${METER_COLS * 5 - 1} ${METER_ROWS * 5 - 1}`}
      aria-hidden="true"
      className="h-3.5 w-auto [--loader-rest:color-mix(in_oklab,var(--loader-lit)_45%,transparent)]"
    >
      {Array.from({ length: total }, (_, i) => {
        // Fill column by column so the meter grows left to right.
        const col = Math.floor(i / METER_ROWS)
        const row = i % METER_ROWS
        const on = i < lit
        return (
          <rect
            key={i}
            x={col * 5}
            y={row * 5}
            width={4}
            height={4}
            rx={1.33}
            style={on && active ? { animationDelay: `${(col + row) * 90}ms` } : undefined}
            className={cn(
              "transition-[fill] duration-200 ease-out",
              !on && "fill-border-strong/40",
              on && !active && "fill-fg-muted",
              on && active && "animate-dot-shimmer fill-loader-lit motion-reduce:animate-none"
            )}
          />
        )
      })}
    </svg>
  )
}

function ChatBoxEffortLevels({
  className,
  ...props
}: Omit<RadioGroup.Props, "value" | "onValueChange">) {
  const { levels, value, setValue, disabled } = useChatBoxEffort()
  const reduceMotion = useReducedMotion()
  const highlightId = React.useId()
  return (
    <LayoutGroup id={highlightId}>
      <RadioGroup
        data-slot="chat-box-effort-levels"
        aria-label="Reasoning effort"
        value={value}
        onValueChange={(next) => setValue(next as number)}
        disabled={disabled}
        className={cn("grid auto-cols-fr grid-flow-col gap-1 p-1", className)}
        {...props}
      >
        {levels.map((level, index) => (
          <Radio.Root
            key={level.label}
            value={index}
            data-slot="chat-box-effort-level"
            className={cn(
              "group/level relative isolate flex cursor-pointer flex-col items-start gap-2 rounded-[calc(var(--radius-control)-4px)] p-2 text-start outline-none select-none",
              "transition-[background-color] duration-150 ease-out",
              "hover:not-data-checked:bg-fg/6 focus-visible:ring-2 focus-visible:ring-focus"
            )}
          >
            {index === value && (
              // One highlight that glides between cards instead of blinking across.
              <motion.span
                layoutId="effort-level-highlight"
                transition={reduceMotion ? { duration: 0 } : slide}
                className="absolute inset-0 -z-10 rounded-[calc(var(--radius-control)-4px)] bg-brand/10"
              />
            )}
            <span className="text-small text-fg-muted group-data-checked/level:text-fg">
              {level.label}
            </span>
            <DotMeter budget={level.budget} active={index === value} />
            {(level.latency || level.cost) && (
              <span className="flex w-full items-center justify-between text-caption text-fg-subtle tabular-nums">
                <span>{level.latency}</span>
                <span>{level.cost}</span>
              </span>
            )}
          </Radio.Root>
        ))}
      </RadioGroup>
    </LayoutGroup>
  )
}

type ChatBoxEffortSpecsProps = React.ComponentProps<"dl"> & {
  items: { label: React.ReactNode; value: React.ReactNode }[]
}

function ChatBoxEffortSpecs({ className, items, ...props }: ChatBoxEffortSpecsProps) {
  return (
    <dl
      data-slot="chat-box-effort-specs"
      className={cn("grid auto-cols-fr grid-flow-col gap-px bg-border", className)}
      {...props}
    >
      {items.map((item, i) => (
        <div key={i} className="flex flex-col gap-0.5 bg-surface-raised px-3 py-2">
          <dt className="text-caption text-fg-subtle">{item.label}</dt>
          <dd className="text-small text-fg tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

type ChatBoxEffortOptionProps = Omit<React.ComponentProps<typeof Switch>, "children"> & {
  label: React.ReactNode
  description?: React.ReactNode
}

function ChatBoxEffortOption({
  label,
  description,
  className,
  ...props
}: ChatBoxEffortOptionProps) {
  const id = React.useId()
  return (
    <div data-slot="chat-box-effort-option" className="flex items-center gap-3 px-3 py-2.5">
      <label htmlFor={id} className="flex min-w-0 flex-1 cursor-pointer flex-col">
        <span className="text-small text-fg">{label}</span>
        {description && <span className="text-caption text-fg-muted">{description}</span>}
      </label>
      <Switch id={id} className={className} {...props} />
    </div>
  )
}

export {
  ChatBoxEffortDetails,
  ChatBoxEffortDetailsHeader,
  ChatBoxEffortLevels,
  ChatBoxEffortOption,
  ChatBoxEffortSpecs,
}
