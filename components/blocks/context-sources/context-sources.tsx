"use client"

import { Collapsible } from "@base-ui/react/collapsible"
import { Switch } from "@base-ui/react/switch"
import * as React from "react"

import {
  ChevronRightIcon,
  CircleCheckFillIcon,
  CircleDashedIcon,
  CloseIcon,
  EditIcon,
  FileIcon,
  FolderListIcon,
  LinkIcon,
  PinIcon,
  ReplayIcon,
} from "@/components/icons"
import { Button } from "@/components/ui/button"
import { DotLoader } from "@/components/ui/dot-loader"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Meta } from "@/components/ui/meta"
import { cn } from "@/lib/utils"

/** A section of a source that can be read on its own, such as a heading in a doc. */
export type ContextSourcePart = {
  id: string
  name: string
  tokens: number
}

export type ContextSource = {
  id: string
  kind: "file" | "url" | "note"
  name: string
  detail?: string
  /** Its cost when read whole. With parts, the parts' sum is used instead. */
  tokens: number
  /** The app it comes from: a logo about 20px square, shown in place of the kind's glyph. */
  icon?: React.ReactNode
  /** Sections that can be picked one by one; selectedIds then holds part ids. */
  parts?: ContextSourcePart[]
  /** How it stands against the original: changed since read, being read, or unreadable. */
  status?: "fresh" | "stale" | "reading" | "error"
  /** Kept when making it fit, and drawn with a pin. */
  pinned?: boolean
}

export type ContextSourcesProps = Omit<React.ComponentProps<"section">, "onChange"> & {
  sources: ContextSource[]
  /** Included source IDs, or part IDs for sources with parts. The host owns this selection. */
  selectedIds: string[]
  onSelectedIdsChange: (ids: string[]) => void
  /** How many tokens the agent can take in. The bar fills against it. */
  limit?: number
  onRemove?: (id: string) => void
  /** Shows Refresh on a stale source and Retry on one that failed. */
  onRefresh?: (id: string) => void
}

const icons = { file: FileIcon, url: LinkIcon, note: EditIcon }
// Each kind its own step of ink in the bar, so a page and a file side by side stay apart.
const inks = { file: "bg-fg/70", url: "bg-fg/45", note: "bg-fg/25" }
const format = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 })

const arrive =
  "transition-[opacity,filter,translate] duration-300 ease-out starting:translate-y-0.5 starting:opacity-0 starting:blur-[3px] motion-reduce:transition-none"

type Sized = {
  source: ContextSource
  on: boolean
  partial: boolean
  tokens: number
  used: number
  picked: number
}

/** What a source costs as selected, and whether any of it is in. */
function measure(source: ContextSource, included: Set<string>): Sized {
  if (!source.parts) {
    const on = included.has(source.id)
    return {
      source,
      on,
      partial: false,
      tokens: source.tokens,
      used: on ? source.tokens : 0,
      picked: 0,
    }
  }
  const picked = source.parts.filter((part) => included.has(part.id))
  const used = picked.reduce((sum, part) => sum + part.tokens, 0)
  const tokens = source.parts.reduce((sum, part) => sum + part.tokens, 0)
  return {
    source,
    on: picked.length > 0,
    partial: picked.length > 0 && picked.length < source.parts.length,
    tokens,
    used,
    picked: picked.length,
  }
}

/** A circle half filled: some of a source is in. */
function CircleHalf({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="9.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 5.5a6.5 6.5 0 0 1 0 13Z" fill="currentColor" />
    </svg>
  )
}

/** The include mark: filled, half or dashed, each arriving with a short fade. */
function Mark({ on, partial }: { on: boolean; partial?: boolean }) {
  if (partial) return <CircleHalf key="half" className={cn("size-4 text-fg", arrive)} />
  return on ? (
    <CircleCheckFillIcon key="on" aria-hidden="true" className={cn("size-4 text-fg", arrive)} />
  ) : (
    <CircleDashedIcon key="off" aria-hidden="true" className={cn("size-4", arrive)} />
  )
}

export function ContextSources({
  sources,
  selectedIds,
  onSelectedIdsChange,
  limit,
  onRemove,
  onRefresh,
  className,
  ...props
}: ContextSourcesProps) {
  const [hot, setHot] = React.useState<string | null>(null)
  const included = new Set(selectedIds)
  const sized = sources.map((source) => measure(source, included))
  const used = sized.reduce((sum, item) => sum + item.used, 0)
  const scale = Math.max(limit ?? used, used, 1)
  // A segment's share of the bar, never thinner than a dot.
  const width = (tokens: number) => `max(4px, ${(tokens / scale) * 100}cqw)`
  const over = limit !== undefined && used > limit

  const idsOf = (source: ContextSource) => source.parts?.map((part) => part.id) ?? [source.id]
  const setSource = (source: ContextSource, checked: boolean) => {
    const ids = idsOf(source)
    const rest = selectedIds.filter((id) => !ids.includes(id))
    onSelectedIdsChange(checked ? [...rest, ...ids] : rest)
  }
  const setPart = (id: string, checked: boolean) =>
    onSelectedIdsChange(
      checked ? [...selectedIds, id] : selectedIds.filter((value) => value !== id)
    )

  // Leave out whole sources, largest first, skipping pinned ones, until it fits.
  const optional = sized.filter((item) => item.on && !item.source.pinned)
  const canFit = over && optional.reduce((sum, item) => sum + item.used, 0) >= used - (limit ?? 0)
  const fit = () => {
    if (limit === undefined) return
    let total = used
    const out = new Set<string>()
    for (const item of [...optional].sort((a, b) => b.used - a.used)) {
      if (total <= limit) break
      total -= item.used
      for (const id of idsOf(item.source)) out.add(id)
    }
    onSelectedIdsChange(selectedIds.filter((id) => !out.has(id)))
  }

  return (
    <section
      data-slot="context-sources"
      data-over={over || undefined}
      aria-label="Context sources"
      className={cn("frame", className)}
      {...props}
    >
      <header className="frame-header">
        <FolderListIcon aria-hidden="true" className="size-4.5 shrink-0" />
        <h2 className="min-w-0 flex-1 truncate">Context</h2>
        <span
          data-slot="context-sources-total"
          role="status"
          className={cn(
            "shrink-0 tabular-nums transition-colors duration-300",
            over ? "text-state-error" : "text-fg-muted"
          )}
        >
          <span className={over ? undefined : "text-fg"}>{format.format(used)}</span>
          {limit !== undefined ? ` of ${format.format(limit)}` : ""} tokens
        </span>
      </header>

      <div className="well flex flex-col gap-2">
        <div
          data-slot="context-sources-bar"
          aria-hidden="true"
          className="@container relative h-1.5 w-full rounded-full bg-surface-sunken"
        >
          {sized.map((item, index, all) => {
            const { source, on } = item
            const lit = hot === source.id && on
            const before = all.slice(0, index).filter((s) => s.on)
            const x = before.length
              ? `calc(${before.map((s) => `${width(s.used)} + 2px`).join(" + ")})`
              : "0px"
            return (
              <span
                key={source.id}
                style={{ width: width(item.used || item.tokens), "--x": x } as React.CSSProperties}
                className={cn(
                  "absolute inset-y-0 left-0 origin-left translate-x-(--x) rounded-full",
                  "transition-[translate,scale,width,opacity,background-color,box-shadow] duration-300 ease-resize motion-reduce:transition-none",
                  !on && "scale-x-0 opacity-0",
                  // The source under the pointer lifts out of the bar.
                  lit && "-translate-y-[3px] scale-y-[1.35] shadow-elevation-sm",
                  over
                    ? lit
                      ? "bg-state-error"
                      : "bg-state-error/60"
                    : lit
                      ? "bg-fg"
                      : inks[source.kind]
                )}
              />
            )
          })}
        </div>
        {over && (
          <div
            data-slot="context-sources-over"
            className={cn("flex min-w-0 items-center gap-2 text-small leading-5", arrive)}
          >
            <p className="min-w-0 flex-1 text-fg-muted">
              <span className="text-state-error">
                Over by {format.format(used - (limit ?? 0))} tokens.
              </span>{" "}
              Leave a source out to fit.
            </p>
            {canFit && (
              <Button size="sm" variant="secondary" onClick={fit} className="shrink-0">
                Make it fit
              </Button>
            )}
          </div>
        )}

        {sources.length ? (
          <ul className="-mx-1 flex min-w-0 flex-col">
            {sized.map((item) => (
              <SourceRow
                key={item.source.id}
                item={item}
                included={included}
                onHot={setHot}
                onSource={setSource}
                onPart={setPart}
                onRemove={onRemove}
                onRefresh={onRefresh}
              />
            ))}
          </ul>
        ) : (
          <p className="py-1 text-small text-fg-muted">Nothing attached yet.</p>
        )}
      </div>
    </section>
  )
}

function SourceRow({
  item,
  included,
  onHot,
  onSource,
  onPart,
  onRemove,
  onRefresh,
}: {
  item: Sized
  included: Set<string>
  onHot: (id: string | null) => void
  onSource: (source: ContextSource, checked: boolean) => void
  onPart: (id: string, checked: boolean) => void
  onRemove?: (id: string) => void
  onRefresh?: (id: string) => void
}) {
  const { source, on, partial } = item
  const Icon = icons[source.kind]
  const parts = source.parts
  const tone = on ? "text-fg" : "text-fg-subtle"
  const hasDetail = Boolean(source.detail || source.status || (parts && partial))

  const name = (
    <span
      data-slot="context-sources-name"
      className={cn("truncate text-body leading-5 transition-colors duration-200", tone)}
    >
      {source.name}
    </span>
  )

  return (
    <Collapsible.Root
      render={<li />}
      data-slot="context-sources-item"
      data-included={on || undefined}
      onPointerEnter={() => onHot(source.id)}
      onPointerLeave={() => onHot(null)}
      className="flex min-w-0 flex-col rounded-inner"
    >
      <div className="flex min-h-9 min-w-0 flex-col gap-0.5 px-1 py-1.5">
        <div className="flex min-w-0 items-center gap-2">
          {/* The app's logo, or the kind's glyph on the same tile: as tall as the name's line,
            and on it. What it is and how fresh starts under the logo. */}
          <span
            data-slot="context-sources-source"
            aria-hidden="true"
            className={cn(
              "grid shrink-0 place-items-center overflow-hidden shadow-[0_0_0_1px_var(--hairline)] transition-[filter,opacity,color] duration-200",
              "size-5 rounded-[5px]",
              source.icon ? "*:size-full" : cn("bg-surface", tone),
              source.icon && !on && "opacity-50 grayscale"
            )}
          >
            {source.icon ?? <Icon className="size-3.5" />}
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="flex min-w-0 items-center gap-1">
              {parts ? (
                <Collapsible.Trigger className="group/parts -mx-1 flex min-w-0 items-center gap-1 rounded-[4px] px-1 text-start outline-none focus-visible:ring-2 focus-visible:ring-focus">
                  {name}
                  <ChevronRightIcon
                    aria-hidden="true"
                    className="size-3 shrink-0 text-fg-subtle transition-transform duration-200 ease-out group-data-panel-open/parts:rotate-90 motion-reduce:transition-none"
                  />
                </Collapsible.Trigger>
              ) : (
                name
              )}
              {source.pinned && (
                <PinIcon aria-label="Pinned" className="size-3 shrink-0 text-fg-subtle" />
              )}
            </span>
          </div>
          <span
            data-slot="context-sources-tokens"
            className={cn(
              "shrink-0 font-mono text-caption tabular-nums transition-colors duration-200",
              on ? "text-fg-muted" : "text-fg-subtle line-through"
            )}
          >
            {format.format(on ? item.used : item.tokens)}
          </span>
          <Tooltip>
            <TooltipTrigger
              render={
                <Switch.Root
                  data-slot="context-sources-toggle"
                  checked={on && !partial}
                  onCheckedChange={(checked) => onSource(source, checked)}
                  aria-label={`${on && !partial ? "Exclude" : "Include"} ${source.name}`}
                  className="grid size-6 shrink-0 place-items-center rounded-inner text-fg-muted outline-none hover:bg-surface-sunken hover:text-fg focus-visible:ring-2 focus-visible:ring-focus"
                />
              }
            >
              <Mark on={on} partial={partial} />
            </TooltipTrigger>
            <TooltipContent>
              {partial ? "Include all" : on ? "Leave out" : "Include"}
            </TooltipContent>
          </Tooltip>
          {onRemove && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    aria-label={`Remove ${source.name}`}
                    onClick={() => onRemove(source.id)}
                    className="size-6 shrink-0 rounded-inner p-0 text-fg-muted hover:text-fg"
                  />
                }
              >
                <CloseIcon aria-hidden="true" className="size-3.5" />
              </TooltipTrigger>
              <TooltipContent>Remove</TooltipContent>
            </Tooltip>
          )}
        </div>
        <Detail item={item} onRefresh={onRefresh} />
      </div>

      {parts && (
        <Collapsible.Panel
          data-slot="context-sources-sections"
          className={cn(
            "h-(--collapsible-panel-height) overflow-hidden",
            "[transition:height_300ms_var(--ease-resize),opacity_200ms_ease-out]",
            "data-ending-style:[transition:height_200ms_var(--ease-resize),opacity_150ms_ease-out]",
            "data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0",
            "motion-reduce:transition-none"
          )}
        >
          {/* The sections, hung from a line under the source, each with its own cost. */}
          <ul
            aria-label={`Sections of ${source.name}`}
            className="ms-3 mb-1 flex flex-col border-s border-border ps-3"
          >
            {parts.map((part) => {
              const picked = included.has(part.id)
              return (
                <li key={part.id} className="flex min-h-7 min-w-0 items-center gap-2 pe-1">
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate text-small transition-colors duration-200",
                      picked ? "text-fg" : "text-fg-subtle"
                    )}
                  >
                    {part.name}
                  </span>
                  <span
                    className={cn(
                      "shrink-0 font-mono text-caption tabular-nums",
                      picked ? "text-fg-muted" : "text-fg-subtle line-through"
                    )}
                  >
                    {format.format(part.tokens)}
                  </span>
                  <Switch.Root
                    checked={picked}
                    onCheckedChange={(checked) => onPart(part.id, checked)}
                    aria-label={`${picked ? "Exclude" : "Include"} ${part.name}`}
                    className="grid size-6 shrink-0 place-items-center rounded-inner text-fg-muted outline-none hover:bg-surface-sunken hover:text-fg focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <Mark on={picked} />
                  </Switch.Root>
                </li>
              )
            })}
          </ul>
        </Collapsible.Panel>
      )}
    </Collapsible.Root>
  )
}

/** The line under a source: where it's from, how much is in, and whether it's current. */
function Detail({ item, onRefresh }: { item: Sized; onRefresh?: (id: string) => void }) {
  const { source } = item
  const share =
    source.parts && item.partial ? `${item.picked} of ${source.parts.length} sections` : undefined
  if (!source.detail && !share && !source.status) return null

  return (
    <span
      data-slot="context-sources-detail"
      className="flex min-w-0 items-center gap-1.5 text-caption leading-4 text-fg-subtle"
    >
      {source.status === "reading" && <DotLoader label="Reading" className="size-3" />}
      {source.status === "reading" ? (
        <span className="min-w-0 truncate">Reading…</span>
      ) : (
        <Meta>
          {source.detail}
          {share}
          {source.status === "stale" && (
            <span className="text-state-warning">Changed since read</span>
          )}
          {source.status === "error" && (
            <span className="text-state-error">Couldn&apos;t read it</span>
          )}
        </Meta>
      )}
      {onRefresh && (source.status === "stale" || source.status === "error") && (
        <button
          data-slot="context-sources-refresh"
          type="button"
          onClick={() => onRefresh(source.id)}
          className="flex shrink-0 items-center gap-1 rounded-[3px] text-fg-muted outline-none transition-colors duration-150 hover:text-fg focus-visible:ring-2 focus-visible:ring-focus"
        >
          <ReplayIcon aria-hidden="true" className="size-3" />
          {source.status === "stale" ? "Refresh" : "Retry"}
        </button>
      )}
    </span>
  )
}
