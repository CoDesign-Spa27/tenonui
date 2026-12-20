"use client"

import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { motion, useReducedMotion } from "motion/react"
import * as React from "react"

import { BranchIcon, CircleCheckFillIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { slide } from "@/lib/motion"
import { Meta } from "@/components/ui/meta"
import { cn } from "@/lib/utils"

export type SourceClaim = {
  id: string
  /** The answer this source gives, such as "June 12". */
  value: string
  /** Where it comes from, such as "Launch brief · May 20". */
  source: string
  /** The passage it comes from, shown once it's picked. */
  excerpt?: string
}

export type SourceConflictProps = React.ComponentProps<"section"> & {
  /** The decision the agent can't make on its own. */
  question: string
  claims: SourceClaim[]
  /** The claim the person confirmed, owned by the host. */
  resolvedId?: string
  onResolve: (id: string) => void
}

const arrive =
  "transition-[opacity,filter,translate] duration-200 ease-out starting:translate-y-0.5 starting:opacity-0 starting:blur-[3px] motion-reduce:transition-none"

export function SourceConflict({
  question,
  claims,
  resolvedId,
  onResolve,
  className,
  ...props
}: SourceConflictProps) {
  const [draft, setDraft] = React.useState<string>()
  const pill = React.useId()
  const reduce = useReducedMotion()
  const resolved = claims.find((claim) => claim.id === resolvedId)
  const selected = claims.find((claim) => claim.id === draft)

  return (
    <section
      aria-label={question}
      data-slot="source-conflict"
      data-state={resolved ? "resolved" : "open"}
      className={cn("frame", className)}
      {...props}
    >
      <header className="frame-header py-1">
        <BranchIcon aria-hidden="true" className="size-4.5 shrink-0" />
        <h2
          data-slot="source-conflict-question"
          className="min-w-0 flex-1 leading-5 whitespace-normal text-pretty"
        >
          {question}
        </h2>
        <span
          key={resolved ? "done" : "open"}
          role="status"
          data-slot="source-conflict-status"
          className={cn("shrink-0 whitespace-nowrap text-fg-muted", arrive)}
        >
          {resolved ? "Settled" : <span className="sr-only">Sources disagree</span>}
        </span>
      </header>

      <div className="well p-1">
        {resolved ? (
          // Settled: the answer and where it's from, and what it won over.
          <div
            key="resolved"
            data-slot="source-conflict-resolved"
            className={cn("flex min-h-11 min-w-0 items-center gap-2.5 px-2.5", arrive)}
          >
            <CircleCheckFillIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-state-success"
            />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-small leading-5 font-medium">{resolved.value}</span>
              <Meta className="text-caption leading-4 text-fg-muted">{resolved.source}</Meta>
            </span>
            {claims
              .filter((claim) => claim.id !== resolved.id)
              .map((claim) => (
                <span
                  key={claim.id}
                  className="shrink-0 text-small text-fg-subtle line-through decoration-fg-subtle/60"
                >
                  <span className="sr-only">Set aside: </span>
                  {claim.value}
                </span>
              ))}
          </div>
        ) : claims.length < 2 ? (
          <p className="px-2 py-2 text-small text-fg-muted">
            Two sources are needed to compare claims.
          </p>
        ) : (
          <RadioGroup
            value={draft ?? null}
            onValueChange={(value) => setDraft(value as string)}
            aria-label="Choose the source the agent should follow"
            data-slot="source-conflict-claims"
            className="segment min-w-0"
          >
            {claims.map((claim) => {
              const on = draft === claim.id
              return (
                <Radio.Root
                  key={claim.id}
                  value={claim.id}
                  data-slot="source-conflict-claim"
                  className="group/claim relative flex min-w-0 flex-1 flex-col items-stretch px-2.5 py-1.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  {on && (
                    <motion.span
                      layoutId={pill}
                      aria-hidden="true"
                      transition={reduce ? { duration: 0 } : slide}
                      className="segment-thumb absolute inset-0"
                    />
                  )}
                  <span
                    className={cn(
                      "relative truncate text-small leading-5 font-medium transition-colors duration-150 ease-out",
                      on ? "text-fg" : "text-fg-muted group-hover/claim:text-fg"
                    )}
                  >
                    {claim.value}
                  </span>
                  <Meta className="relative text-caption leading-4 text-fg-subtle">
                    {claim.source}
                  </Meta>
                </Radio.Root>
              )
            })}
          </RadioGroup>
        )}
      </div>

      {!resolved && claims.length >= 2 && (
        <div className="frame-footer flex-nowrap">
          <p
            key={selected?.id ?? "none"}
            title={selected?.excerpt}
            data-slot="source-conflict-excerpt"
            className={cn("min-w-0 flex-1 truncate text-small text-fg-muted", arrive)}
          >
            {selected
              ? selected.excerpt
                ? `“${selected.excerpt}”`
                : selected.source.replace(/\s+·\s+/g, ", ")
              : "Pick the one to follow."}
          </p>
          <Button
            variant="secondary"
            size="sm"
            disabled={!selected}
            aria-label="Use selected source"
            onClick={() => selected && onResolve(selected.id)}
            className="shrink-0"
          >
            {selected ? `Use ${selected.value}` : "Use"}
          </Button>
        </div>
      )}
    </section>
  )
}
