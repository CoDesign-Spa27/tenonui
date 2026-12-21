"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import {
  AlertIcon,
  CircleCheckFillIcon,
  CircleDashedIcon,
  CircleDashedXIcon,
  CircleProgressIcon,
  CircleSlashIcon,
  PauseIcon,
  PlayIcon,
  ReplayIcon,
  StopIcon,
} from "@/components/icons"
import { Button } from "@/components/ui/button"
import { DotLoader } from "@/components/ui/dot-loader"
import { Meta } from "@/components/ui/meta"
import { resize } from "@/lib/motion"
import { cn } from "@/lib/utils"

export type RunStatus =
  "queued" | "running" | "pausing" | "paused" | "completed" | "failed" | "cancelled"

export type RunStep = {
  id: string
  label: string
  /** The logo of the app the step works in, about 16px square. */
  icon?: React.ReactNode
  /** The app's name, read out with the logo. */
  app?: string
  status: "waiting" | "running" | "done" | "failed" | "skipped"
  /** Done: what it made. Running: what it's doing. Failed: what went wrong. */
  detail?: string
}

export type RunControlsProps = React.ComponentProps<"section"> & {
  title: string
  status: RunStatus
  /** The run's steps, in order. Progress, the stop check and Retry from a step come from them. */
  steps?: RunStep[]
  /** Without steps: how many are done, and of how many. */
  completed?: number
  total?: number
  /** Seconds the run has taken. Keeps counting while it runs. */
  elapsedSeconds?: number
  /** Seconds it should still take. */
  remainingSeconds?: number
  /** What it has cost so far, such as "$0.18". */
  cost?: string
  onPause?: () => void
  onResume?: () => void
  onStop?: () => void
  /** Failed or stopped: go again from the step it stopped at, or from the start. */
  onRetry?: (from: "step" | "start") => void
}

const statusText: Record<RunStatus, string> = {
  queued: "Queued",
  running: "Running",
  pausing: "Pausing",
  paused: "Paused",
  completed: "Completed",
  failed: "Failed",
  cancelled: "Stopped",
}

/** Text that's being worked on: a light band sweeping across it, as in Thinking. */
const shimmer =
  "animate-text-shimmer bg-[linear-gradient(90deg,var(--fg-subtle)_30%,var(--fg)_50%,var(--fg-subtle)_70%)] bg-size-[200%_100%] bg-clip-text text-transparent motion-reduce:animate-none motion-reduce:text-fg-muted"

/** A new state arrives out of a slight blur, so the change reads without a jump. */
const arrive =
  "transition-[opacity,filter] duration-200 ease-out starting:opacity-0 starting:blur-[2px] motion-reduce:transition-none"

function clock(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds))
  const hours = Math.floor(whole / 3600)
  const minutes = Math.floor((whole % 3600) / 60)
  const rest = String(whole % 60).padStart(2, "0")
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`
}

function roughly(seconds: number) {
  if (seconds < 60) return `${Math.max(5, Math.round(seconds / 5) * 5)}s`
  return `${Math.round(seconds / 60)}m`
}

/** The elapsed time, counting on from the host's value while the run is going. */
function useElapsed(base: number | undefined, live: boolean) {
  const [extra, setExtra] = React.useState(0)
  React.useEffect(() => {
    setExtra(0)
    if (!live || base === undefined) return
    const started = performance.now()
    const timer = window.setInterval(() => setExtra((performance.now() - started) / 1000), 250)
    return () => window.clearInterval(timer)
  }, [base, live])
  return base === undefined ? undefined : base + extra
}

/** How a step stands, as a mark in the column before its logo. */
function StepMark({ status }: { status: RunStep["status"] }) {
  const mark = "size-3.5 shrink-0"
  if (status === "running") return <DotLoader label="Running" className={mark} />
  if (status === "done")
    return <CircleCheckFillIcon aria-label="Done" className={cn(mark, "text-state-success")} />
  if (status === "failed")
    return <CircleDashedXIcon aria-label="Failed" className={cn(mark, "text-state-error")} />
  if (status === "skipped")
    return <CircleSlashIcon aria-label="Won't run" className={cn(mark, "text-fg-subtle")} />
  return <CircleDashedIcon aria-label="Waiting" className={cn(mark, "text-fg-subtle")} />
}

function StepLogo({ step }: { step: RunStep }) {
  if (!step.icon) return null
  const idle = step.status === "waiting" || step.status === "skipped"
  return (
    <span
      role={step.app ? "img" : undefined}
      aria-label={step.app}
      aria-hidden={step.app ? undefined : true}
      className={cn(
        "grid size-4 shrink-0 place-items-center overflow-hidden rounded-[4px] shadow-[0_0_0_1px_var(--hairline)] transition-[opacity,filter] duration-200 *:size-full",
        idle && "opacity-50 grayscale"
      )}
    >
      {step.icon}
    </span>
  )
}

export function RunControls({
  title,
  status,
  steps,
  completed,
  total,
  elapsedSeconds,
  remainingSeconds,
  cost,
  onPause,
  onResume,
  onStop,
  onRetry,
  className,
  ...props
}: RunControlsProps) {
  const reduce = useReducedMotion()
  const [confirming, setConfirming] = React.useState(false)
  const live = status === "running" || status === "pausing"
  const elapsed = useElapsed(elapsedSeconds, live)

  const done = steps?.filter((step) => step.status === "done") ?? []
  const current = steps?.find((step) => step.status === "running")
  const stuckAt = steps?.findIndex((step) => step.status === "failed" || step.status === "waiting")
  const count = steps ? done.length : completed
  const of = steps ? steps.length : total
  const progress = of && of > 0 ? Math.min(1, Math.max(0, (count ?? 0) / of)) : 0

  const canToggle =
    ((status === "running" || status === "pausing") && onPause) ||
    ((status === "paused" || status === "pausing") && onResume)
  const canStop =
    (status === "running" || status === "pausing" || status === "paused" || status === "queued") &&
    onStop
  const canRetry = (status === "failed" || status === "cancelled") && onRetry
  // Going again from a step only makes sense when there's one to go from and work before it.
  const fromStep = steps && stuckAt !== undefined && stuckAt > 0 ? stuckAt : undefined

  // A run that stops on its own closes the question.
  React.useEffect(() => {
    if (!canStop) setConfirming(false)
  }, [canStop])

  const stop = () => {
    // Nothing done yet means nothing to lose: stop straight away.
    if (done.length === 0) onStop?.()
    else setConfirming(true)
  }

  const left = steps
    ? steps.filter((step) => step.status === "waiting" || step.status === "running").length
    : 0

  return (
    <section
      data-slot="run-controls"
      data-status={status}
      aria-label={title}
      className={cn("frame", className)}
      {...props}
    >
      <header className="frame-header">
        <CircleProgressIcon aria-hidden="true" className="size-4.5 shrink-0" value={progress} />
        <h2 data-slot="run-controls-title" className="min-w-0 flex-1 truncate">
          {title}
        </h2>
        <span
          key={status}
          role="status"
          data-slot="run-controls-status"
          className={cn(
            "shrink-0 text-fg-muted",
            status === "running" && "text-state-running",
            status === "failed" && "text-state-error",
            status === "completed" && "text-state-success",
            arrive
          )}
        >
          {statusText[status]}
        </span>
      </header>

      <div className="well flex flex-col gap-2.5">
        {/* Where it stands: steps, time and money, then the bar. */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <span
            data-slot="run-controls-meta"
            className="flex min-w-0 text-small leading-5 text-fg-muted tabular-nums"
          >
            <Meta wrap>
              {of !== undefined && of > 0 && `${Math.min(count ?? 0, of)} of ${of} steps`}
              {elapsed !== undefined && `${clock(elapsed)} elapsed`}
              {live && remainingSeconds !== undefined && `about ${roughly(remainingSeconds)} left`}
              {cost}
            </Meta>
          </span>
          {of !== undefined && of > 0 && (
            <div
              role="progressbar"
              aria-label="Run progress"
              data-slot="run-controls-progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
              className="h-1 w-full overflow-hidden rounded-full bg-surface-sunken"
            >
              {/* Grows from the start as steps finish, by transform, rather than jumping. */}
              <div
                style={{ scale: `${progress} 1` }}
                className={cn(
                  "h-full w-full origin-left rounded-full transition-[scale,background-color] duration-300 ease-out motion-reduce:transition-none rtl:origin-right",
                  status === "failed"
                    ? "bg-state-error"
                    : status === "paused" || status === "cancelled"
                      ? "bg-fg-subtle"
                      : "bg-brand"
                )}
              />
            </div>
          )}
        </div>

        {steps && steps.length > 0 && (
          <ol aria-label="Steps" data-slot="run-controls-steps" className="flex min-w-0 flex-col">
            {steps.map((step) => (
              <li key={step.id} data-status={step.status} className="flex min-w-0 gap-2.5 py-1">
                <span className="flex h-5 shrink-0 items-center">
                  <StepMark status={step.status} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="flex min-w-0 items-center gap-2">
                    <StepLogo step={step} />
                    <span
                      className={cn(
                        "min-w-0 truncate text-small leading-5",
                        step.status === "waiting" || step.status === "skipped"
                          ? "text-fg-muted"
                          : "text-fg",
                        step.status === "skipped" && "line-through decoration-fg-subtle"
                      )}
                    >
                      {step.label}
                    </span>
                    {step.detail && (
                      <span
                        key={step.status + step.detail}
                        data-slot="run-controls-step-detail"
                        className={cn(
                          "ms-auto min-w-0 shrink-[3] truncate text-caption leading-5",
                          step.status === "failed"
                            ? "text-state-error"
                            : step.status === "running"
                              ? shimmer
                              : "text-fg-subtle",
                          arrive
                        )}
                      >
                        {step.detail}
                      </span>
                    )}
                  </span>
                  {/* Pausing: this step finishes before the run holds. */}
                  {step.status === "running" && status === "pausing" && (
                    <span className={cn("text-caption leading-5 text-fg-muted", arrive)}>
                      Pausing once this step finishes
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        )}

        {/* Stop asks first, and says what stays done. */}
        <AnimatePresence initial={false}>
          {confirming && (
            <motion.div
              role="alertdialog"
              aria-label="Stop the run?"
              data-slot="run-controls-confirm"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={reduce ? { duration: 0 } : resize}
              className="overflow-hidden"
            >
              <div className="well-inset m-px flex min-w-0 flex-col gap-2 bg-surface px-3 py-2.5 shadow-[0_0_0_1px_var(--border)]">
                <p className="flex min-w-0 items-start gap-2 text-small leading-5 text-fg">
                  <AlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-fg-muted" />
                  <span className="min-w-0">
                    Stop the run?{" "}
                    <span className="text-fg-muted">
                      {left > 0 ? `${left} ${left === 1 ? "step" : "steps"} won't run. ` : ""}
                      What's done stays:
                    </span>
                  </span>
                </p>
                <ul aria-label="Stays done" className="flex min-w-0 flex-col gap-1 ps-6">
                  {done.map((step) => (
                    <li key={step.id} className="flex min-w-0 items-center gap-2">
                      <StepLogo step={step} />
                      <span className="min-w-0 truncate text-small leading-5 text-fg">
                        {step.detail ?? step.label}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="flex justify-end gap-1">
                  <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
                    Keep running
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      setConfirming(false)
                      onStop?.()
                    }}
                  >
                    Stop run
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* The controls, on the frame under the well. */}
      {(canToggle || canStop || canRetry) && !confirming && (
        <div data-slot="run-controls-actions" className="frame-footer justify-end gap-1">
          {canRetry && fromStep !== undefined && (
            <Button size="sm" variant="ghost" onClick={() => onRetry?.("start")}>
              Start over
            </Button>
          )}
          {canRetry && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onRetry?.(fromStep !== undefined ? "step" : "start")}
            >
              <ReplayIcon aria-hidden="true" className="size-3.5" />
              {fromStep !== undefined
                ? `${status === "cancelled" ? "Continue" : "Retry"} from step ${fromStep + 1}`
                : "Retry"}
            </Button>
          )}
          {canStop && (
            <Button size="sm" variant="ghost" onClick={stop}>
              <StopIcon aria-hidden="true" className="size-3.5" />
              Stop
            </Button>
          )}
          {/* One button for both, so focus stays on it; its label cross-fades as it flips. */}
          {canToggle && (
            <Button
              size="sm"
              variant="secondary"
              onClick={status === "running" ? onPause : onResume}
            >
              <span
                key={status === "running" ? "pause" : "resume"}
                className={cn("flex items-center gap-1.5", arrive)}
              >
                {status === "running" ? (
                  <>
                    <PauseIcon aria-hidden="true" className="size-3.5" />
                    {current ? "Pause after this step" : "Pause"}
                  </>
                ) : (
                  <>
                    <PlayIcon aria-hidden="true" className="size-3.5" />
                    {status === "pausing" ? "Keep going" : "Resume"}
                  </>
                )}
              </span>
            </Button>
          )}
        </div>
      )}
    </section>
  )
}
