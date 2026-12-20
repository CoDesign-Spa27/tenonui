"use client"

import * as React from "react"

import { AgentsIcon, AlertIcon, CircleDashedIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { DotLoader } from "@/components/ui/dot-loader"
import { cn } from "@/lib/utils"

export type HandoffStatus = "queued" | "active" | "returned" | "failed"

export type HandoffProps = React.ComponentProps<"article"> & {
  /** The agent handing the work off. */
  from: string
  /** The agent taking it. */
  to: string
  /** What it was asked to do. */
  task: string
  status: HandoffStatus
  /** What it brought back, or why it couldn't. */
  result?: string
  /** Open the other agent's own thread. */
  onOpen?: () => void
}

const verbs: Record<HandoffStatus, string> = {
  queued: "Handing off to",
  active: "Handed off to",
  returned: "Handed off to",
  failed: "Handed off to",
}

const statusWords: Record<HandoffStatus, string> = {
  queued: "Queued",
  active: "Working",
  returned: "Returned",
  failed: "Failed",
}

export function Handoff({
  from,
  to,
  task,
  status,
  result,
  onOpen,
  className,
  ...props
}: HandoffProps) {
  return (
    <article
      data-slot="handoff"
      data-status={status}
      aria-busy={status === "active" || undefined}
      className={cn("frame transition-[box-shadow] duration-150 ease-out", className)}
      {...props}
    >
      <header className="frame-header">
        <span
          aria-hidden="true"
          data-slot="handoff-icon"
          className="grid size-4.5 shrink-0 place-items-center text-fg"
        >
          {status === "active" ? (
            <DotLoader aria-hidden="true" className="size-4.5" />
          ) : status === "failed" ? (
            <AlertIcon className="size-4.5 text-state-error" />
          ) : status === "queued" ? (
            <CircleDashedIcon className="size-4.5 text-fg-subtle" />
          ) : (
            <AgentsIcon className="size-4.5" />
          )}
        </span>
        <span data-slot="handoff-verb" className="shrink-0 whitespace-nowrap text-fg-muted">
          {verbs[status]}
        </span>
        <span data-slot="handoff-agent" className="min-w-0 flex-auto truncate text-fg">
          {to}
        </span>
        <span
          data-slot="handoff-status"
          role="status"
          className={cn(
            "min-w-[7ch] shrink-[3] truncate text-end",
            status === "returned" && "text-state-success",
            status === "failed" && "text-state-error",
            (status === "queued" || status === "active") && "text-fg-muted"
          )}
        >
          {statusWords[status]}
        </span>
      </header>

      <div className="px-4 py-2 flex flex-col gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p data-slot="handoff-task" className="text-body leading-5 text-pretty text-fg">
            {task}
          </p>
          <p data-slot="handoff-from" className="text-small leading-5 text-fg-muted">
            Asked by {from}
          </p>
        </div>
        {result && (
          <p
            data-slot="handoff-result"
            className={cn(
              "well-inset bg-surface-sunken px-3 py-2.5 text-small leading-5 text-pretty",
              status === "failed" ? "text-state-error" : "text-fg"
            )}
          >
            {result}
          </p>
        )}
      </div>
      {onOpen && (
        <div data-slot="handoff-footer" className="frame-footer justify-end">
          <Button onClick={onOpen}>Open {to}&apos;s thread</Button>
        </div>
      )}
    </article>
  )
}
