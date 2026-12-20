"use client"

import * as React from "react"

import {
  AlertIcon,
  CheckIcon,
  CircleCheckFillIcon,
  CircleDashedIcon,
  CodeIcon,
  CopyIcon,
  ReplayIcon,
} from "@/components/icons"
import { Button } from "@/components/ui/button"
import { DotLoader } from "@/components/ui/dot-loader"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export type StructuredOutputField = {
  /** Dot-separated path into value. */
  path: string
  label?: string
  status: "valid" | "invalid" | "pending"
  issue?: string
}

export type StructuredOutputProps = React.ComponentProps<"section"> & {
  title: string
  value: Record<string, unknown>
  fields: StructuredOutputField[]
  onRetry?: () => void
}

const arrive =
  "transition-[opacity,filter,translate] duration-200 ease-out starting:translate-y-0.5 starting:opacity-0 starting:blur-[3px] motion-reduce:transition-none"

function atPath(value: Record<string, unknown>, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>(
      (current, key) =>
        current && typeof current === "object"
          ? (current as Record<string, unknown>)[key]
          : undefined,
      value
    )
}

/** A value as it reads in JSON, coloured by what it is. */
function Literal({ value }: { value: unknown }) {
  if (value === undefined) return <span className="text-fg-subtle italic">missing</span>
  if (typeof value === "string") return <span className="text-fg">&quot;{value}&quot;</span>
  if (typeof value === "number" || typeof value === "boolean" || value === null)
    return <span className="text-fg">{String(value)}</span>
  if (Array.isArray(value))
    return (
      <span className="text-fg-subtle">
        [
        {value.map((item, i) => (
          <React.Fragment key={i}>
            {i > 0 && ", "}
            <Literal value={item} />
          </React.Fragment>
        ))}
        ]
      </span>
    )
  return <span className="text-fg-muted">{JSON.stringify(value)}</span>
}

function IconAction({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            aria-label={label}
            onClick={onClick}
            className="size-6 shrink-0 rounded-inner p-0 text-fg-muted hover:text-fg"
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

export function StructuredOutput({
  title,
  value,
  fields,
  onRetry,
  className,
  ...props
}: StructuredOutputProps) {
  const [copied, setCopied] = React.useState(false)
  const invalid = fields.filter((field) => field.status === "invalid").length
  const pending = fields.filter((field) => field.status === "pending").length
  const state = fields.length === 0 ? "empty" : invalid ? "invalid" : pending ? "pending" : "valid"

  React.useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(value, null, 2))
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section
      data-slot="structured-output"
      data-state={state}
      aria-label={title}
      className={cn("frame", className)}
      {...props}
    >
      <header className="frame-header">
        <CodeIcon aria-hidden="true" className="size-4.5 shrink-0" />
        <h2 data-slot="structured-output-title" className="min-w-0 flex-1 truncate">
          {title}
        </h2>
        <span
          key={state}
          role="status"
          data-slot="structured-output-status"
          className={cn(
            "flex shrink-0 items-center gap-1.5 whitespace-nowrap pe-1",
            arrive,
            invalid ? "text-fg" : "text-fg-muted"
          )}
        >
          {state === "empty"
            ? "No fields"
            : invalid
              ? `${invalid} invalid`
              : pending
                ? "Validating"
                : "Valid"}
          {state === "invalid" ? (
            <AlertIcon aria-hidden="true" className="size-3.5 text-state-error" />
          ) : state === "pending" ? (
            <DotLoader aria-hidden="true" className="size-3.5" />
          ) : state === "valid" ? (
            <CircleCheckFillIcon aria-hidden="true" className="size-3.5 text-state-success" />
          ) : null}
        </span>
        <IconAction label={copied ? "Copied" : "Copy JSON"} onClick={copy}>
          {copied ? (
            <CheckIcon aria-hidden="true" className="size-3.5" />
          ) : (
            <CopyIcon aria-hidden="true" className="size-3.5" />
          )}
        </IconAction>
        {onRetry && (
          <IconAction label="Validate again" onClick={onRetry}>
            <ReplayIcon aria-hidden="true" className="size-3.5" />
          </IconAction>
        )}
      </header>

      {fields.length ? (
        <div
          data-slot="structured-output-fields"
          className="well no-scrollbar overflow-x-auto px-0 py-[calc(var(--well-pad)/2)] font-mono text-small leading-[1.375rem]"
        >
          <div className="w-max min-w-full">
            <p aria-hidden="true" className="px-(--well-pad) text-fg-subtle">
              {"{"}
            </p>
            <dl>
              {fields.map((field, index) => {
                const content = atPath(value, field.path)
                const bad = field.status === "invalid"
                return (
                  <div
                    key={field.path}
                    data-slot="structured-output-field"
                    data-status={field.status}
                    className={cn(
                      "transition-colors duration-150 ease-out",
                      bad && "bg-state-error/8"
                    )}
                  >
                    <div className="flex items-center gap-1 ps-[calc(var(--well-pad)*2)] pe-(--well-pad) whitespace-pre">
                      <dt className="text-fg-muted">
                        {field.label ?? field.path}
                        <span aria-hidden="true" className="text-fg-subtle">
                          :
                        </span>
                      </dt>
                      <dd
                        key={JSON.stringify(content)}
                        className={cn(
                          arrive,
                          bad &&
                            "underline decoration-state-error/80 decoration-wavy decoration-1 underline-offset-4"
                        )}
                      >
                        <Literal value={content} />
                        {index < fields.length - 1 && (
                          <span aria-hidden="true" className="text-fg-subtle">
                            ,
                          </span>
                        )}
                      </dd>
                      {field.status !== "valid" && (
                        <span aria-hidden="true" className="ms-1.5 grid place-items-center">
                          {bad ? (
                            <AlertIcon className="size-3.5 text-state-error" />
                          ) : (
                            <CircleDashedIcon className="size-3.5 text-fg-subtle" />
                          )}
                        </span>
                      )}
                      <span className="sr-only">
                        {bad ? ", invalid" : field.status === "pending" ? ", checking" : ""}
                      </span>
                    </div>
                    {field.issue && bad && (
                      <p
                        data-slot="structured-output-issue"
                        className={cn(
                          "ps-[calc(var(--well-pad)*2)] pe-(--well-pad) pb-1 font-sans text-small leading-5 text-state-error",
                          arrive
                        )}
                      >
                        {field.issue}
                      </p>
                    )}
                  </div>
                )
              })}
            </dl>
            <p aria-hidden="true" className="px-(--well-pad) text-fg-subtle">
              {"}"}
            </p>
          </div>
        </div>
      ) : (
        <div className="well text-small text-fg-muted">No fields to validate.</div>
      )}
    </section>
  )
}
