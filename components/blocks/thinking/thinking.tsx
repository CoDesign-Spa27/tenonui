"use client"

import { Collapsible } from "@base-ui/react/collapsible"
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react"
import * as React from "react"

import { ChevronRightIcon, ThinkingIcon } from "@/components/icons"
import { DotLoader } from "@/components/ui/dot-loader"
import { enter, resize } from "@/lib/motion"
import { cn } from "@/lib/utils"

export type ThinkingStatus = "thinking" | "done"

type ThinkingContextValue = {
  status: ThinkingStatus
  /** Whole seconds spent thinking: live while thinking, then fixed. */
  seconds: number
  open: boolean
}

const ThinkingContext = React.createContext<ThinkingContextValue | null>(null)

export function useThinking() {
  const context = React.useContext(ThinkingContext)
  if (!context) throw new Error("Thinking parts must be rendered inside <Thinking>.")
  return context
}

/** Counts whole seconds while `running`, from when it started; holds the count after. */
function useElapsed(running: boolean) {
  const [seconds, setSeconds] = React.useState(0)
  React.useEffect(() => {
    if (!running) return
    const start = Date.now()
    setSeconds(0)
    const id = window.setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => window.clearInterval(id)
  }, [running])
  return seconds
}

type ThinkingProps = Omit<Collapsible.Root.Props, "render"> & {
  /** "thinking" while the model reasons, "done" once it has an answer. */
  status?: ThinkingStatus
  /** How long it thought, in seconds. Leave out to time it from `status`. */
  duration?: number
  /** Fold the steps away when thinking finishes. Defaults to true. */
  autoCollapse?: boolean
}

function Thinking({
  status = "done",
  duration,
  autoCollapse = true,
  open: openProp,
  defaultOpen = status === "thinking",
  onOpenChange,
  className,
  children,
  ...props
}: ThinkingProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen)
  const open = openProp ?? uncontrolled
  const elapsed = useElapsed(status === "thinking")
  const seconds = duration ?? elapsed

  const setOpen = React.useCallback(
    (next: boolean, details: Collapsible.Root.ChangeEventDetails) => {
      if (openProp === undefined) setUncontrolled(next)
      onOpenChange?.(next, details)
    },
    [openProp, onOpenChange]
  )

  // Open when thinking starts, so the steps are watched as they arrive; fold
  // them away when it ends. Only when uncontrolled: a controlled open is the caller's.
  const previous = React.useRef(status)
  React.useEffect(() => {
    if (previous.current === status) return
    previous.current = status
    if (openProp !== undefined) return
    if (status === "thinking") setUncontrolled(true)
    else if (autoCollapse) setUncontrolled(false)
  }, [status, autoCollapse, openProp])

  const context = React.useMemo(() => ({ status, seconds, open }), [status, seconds, open])

  return (
    <ThinkingContext.Provider value={context}>
      <Collapsible.Root
        open={open}
        onOpenChange={setOpen}
        data-slot="thinking"
        data-status={status}
        // Always full width: opening only adds height, as the panel unfolds.
        className={cn("flex w-full flex-col font-sans", className)}
        {...props}
      >
        {children}
      </Collapsible.Root>
    </ThinkingContext.Provider>
  )
}

/** "18s", or "1m 12s" past a minute. */
function formatSeconds(seconds: number) {
  if (seconds < 60) return `${seconds}s`
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`
}

type ThinkingTriggerProps = Omit<Collapsible.Trigger.Props, "children"> & {
  /** Shown while thinking. */
  label?: React.ReactNode
  /** Shown when done; gets the seconds. */
  doneLabel?: (seconds: number) => React.ReactNode
}

function ThinkingTrigger({
  className,
  label = "Thinking…",
  doneLabel = (seconds) =>
    seconds < 1 ? "Thought for a moment" : `Thought for ${formatSeconds(seconds)}`,
  ...props
}: ThinkingTriggerProps) {
  const { status, seconds } = useThinking()
  const thinking = status === "thinking"
  const reduceMotion = useReducedMotion()

  // The two labels cross-fade through a blur while the row slides to its new width.
  const swap = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, filter: "blur(4px)", y: 3 },
        animate: { opacity: 1, filter: "blur(0px)", y: 0 },
        exit: { opacity: 0, filter: "blur(4px)", y: -3 },
      }
  const transition = reduceMotion
    ? { duration: 0 }
    : {
        default: enter,
        layout: resize,
      }

  return (
    <Collapsible.Trigger
      data-slot="thinking-trigger"
      className={cn(
        "group/trigger relative flex min-h-control-md w-fit items-center gap-1.5 rounded-control text-start text-small outline-none select-none",
        "focus-visible:ring-2 focus-visible:ring-focus",
        className
      )}
      {...props}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <TriggerLabel
          key={thinking ? "thinking" : "done"}
          layout
          {...swap}
          transition={transition}
          className="flex items-center gap-1.5 whitespace-nowrap"
        >
          {thinking ? (
            <>
              <ThinkingMark />
              <span className="animate-text-shimmer bg-[linear-gradient(90deg,var(--fg-subtle)_30%,var(--fg)_50%,var(--fg-subtle)_70%)] bg-size-[200%_100%] bg-clip-text text-transparent motion-reduce:animate-none motion-reduce:text-fg-muted">
                {label}
              </span>
              <span className="font-mono text-caption text-fg-muted tabular-nums">
                {formatSeconds(seconds)}
              </span>
            </>
          ) : (
            <>
              <ThinkingIcon className="size-4 text-fg-muted" />
              <span className="text-fg-muted transition-colors duration-150 group-hover/trigger:text-fg">
                {doneLabel(seconds)}
              </span>
            </>
          )}
        </TriggerLabel>
      </AnimatePresence>
      <motion.span layout="position" transition={transition} aria-hidden="true" className="grid">
        <ChevronRightIcon
          className={cn(
            "size-3.5 text-fg-subtle transition-[rotate] duration-200 ease-out motion-reduce:transition-none",
            "group-data-panel-open/trigger:rotate-90"
          )}
        />
      </motion.span>
    </Collapsible.Trigger>
  )
}

/** A label that, on its way out, is hidden from assistive tech, so only the new one is read. */
function TriggerLabel(props: React.ComponentProps<typeof motion.span>) {
  const present = useIsPresent()
  return <motion.span aria-hidden={present ? undefined : true} {...props} />
}

function ThinkingMark() {
  return (
    <span
      aria-hidden="true"
      className="grid size-4.5 shrink-0 place-items-center rounded-[6px] bg-brand"
    >
      <DotLoader
        aria-hidden="true"
        className="size-4 [--dot-tile:rgb(255_255_255/0.22)] [--loader-lit:#fff] [--loader-rest:rgb(255_255_255/0.5)]"
      />
    </span>
  )
}

function ThinkingContent({ className, children, ...props }: Collapsible.Panel.Props) {
  return (
    <Collapsible.Panel
      data-slot="thinking-content"
      className={cn(
        "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-300 ease-out-expo motion-reduce:transition-none",
        "data-starting-style:h-0 data-ending-style:h-0",
        className
      )}
      {...props}
    >
      <div
        role="log"
        aria-live="polite"
        className="mt-2.5 flex flex-col gap-2 dark:bg-surface-raised bg-surface-sunken rounded-lg p-3"
      >
        {children}
      </div>
    </Collapsible.Panel>
  )
}

function ThinkingStep({ className, children, ...props }: React.ComponentProps<"p">) {
  const { status } = useThinking()
  const reduceMotion = useReducedMotion()
  // Only words that arrive while thinking animate; reopening a finished step shows it as is.
  const animate = status === "thinking" && !reduceMotion

  return (
    <p
      data-slot="thinking-step"
      className={cn(
        "text-small leading-5 text-pretty text-fg-muted transition-colors duration-300 ease-out",
        "in-data-[status=thinking]:last:text-fg",
        "in-data-[status=thinking]:last:after:ms-0.5 in-data-[status=thinking]:last:after:inline-block in-data-[status=thinking]:last:after:h-[1em] in-data-[status=thinking]:last:after:w-0.5 in-data-[status=thinking]:last:after:translate-y-0.5 in-data-[status=thinking]:last:after:animate-pulse in-data-[status=thinking]:last:after:rounded-full in-data-[status=thinking]:last:after:bg-brand",
        className
      )}
      {...props}
    >
      {typeof children === "string" ? (
        <StreamedWords text={children} animate={animate} />
      ) : (
        children
      )}
    </p>
  )
}

const wordIn = { opacity: 0, filter: "blur(6px)" }
const wordShown = { opacity: 1, filter: "blur(0px)" }
const wordTransition = enter

function StreamedWords({ text, animate }: { text: string; animate: boolean }) {
  const words = text.split(/\s+/).filter(Boolean)
  return words.map((word, index) => (
    <React.Fragment key={index}>
      {index > 0 && " "}
      <motion.span
        className="inline-block"
        initial={animate ? wordIn : false}
        animate={wordShown}
        transition={wordTransition}
      >
        {word}
      </motion.span>
    </React.Fragment>
  ))
}

export { Thinking, ThinkingContent, ThinkingStep, ThinkingTrigger, type ThinkingProps }
