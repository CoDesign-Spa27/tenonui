"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { CheckIcon, CopyIcon, DownloadIcon, FileIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { enter, slide } from "@/lib/motion"
import { Meta } from "@/components/ui/meta"
import { cn } from "@/lib/utils"

import { DocumentReader } from "./document-reader"

export type ArtifactVersion = {
  id: string
  label: string
  /** Plain text or code to preview, copy, and download. */
  content?: string
  /** Image preview URL. Supply downloadUrl separately if it can be downloaded. */
  imageUrl?: string
  /** A URL the browser can download. */
  downloadUrl?: string
  /** What changed in this version, in a line. */
  description?: string
  /** Who made this version, such as "Ops agent" or "Maya Chen". */
  by?: string
  /** When it was made, already formatted, such as "Dec 13, 09:42". */
  time?: string
}

export type ArtifactProps = Omit<React.ComponentProps<"article">, "onChange"> & {
  name: string
  /** Human-readable file type shown in the header. */
  type?: string
  /** MIME type used when downloading text content. */
  mimeType?: string
  /** Newest first. Each text version is compared with the one after it. */
  versions: ArtifactVersion[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
}

export function lineChanges(prev: string, next: string) {
  const a = prev.split("\n")
  const b = next.split("\n")
  const added = new Set<number>()
  if (a.length * b.length > 1_000_000) {
    const pool = new Map<string, number>()
    for (const line of a) pool.set(line, (pool.get(line) ?? 0) + 1)
    let kept = 0
    b.forEach((line, i) => {
      const left = pool.get(line) ?? 0
      if (left > 0) {
        pool.set(line, left - 1)
        kept++
      } else added.add(i + 1)
    })
    return { added, removed: a.length - kept }
  }
  const width = b.length + 1
  const table = new Uint32Array((a.length + 1) * width)
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      table[i * width + j] =
        a[i] === b[j]
          ? table[(i + 1) * width + j + 1] + 1
          : Math.max(table[(i + 1) * width + j], table[i * width + j + 1])
  let i = 0
  let j = 0
  let removed = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++
      j++
    } else if (table[(i + 1) * width + j] >= table[i * width + j + 1]) {
      removed++
      i++
    } else added.add(++j)
  }
  removed += a.length - i
  while (j < b.length) added.add(++j)
  return { added, removed }
}

export function Artifact({
  name,
  type,
  mimeType,
  versions,
  value,
  defaultValue,
  onValueChange,
  className,
  ...props
}: ArtifactProps) {
  const [ownValue, setOwnValue] = React.useState(defaultValue ?? versions[0]?.id)
  const [copied, setCopied] = React.useState(false)
  const [showChanges, setShowChanges] = React.useState(true)
  // Only a version the reader picks fades in; the first one is simply there.
  const [switched, setSwitched] = React.useState(false)
  const id = React.useId()
  const reduceMotion = useReducedMotion()

  const selected = versions.find((version) => version.id === (value ?? ownValue)) ?? versions[0]
  const index = selected ? versions.indexOf(selected) : -1
  const previous = index >= 0 ? versions[index + 1] : undefined
  const isMarkdown =
    /\.(md|markdown)$/i.test(name) ||
    mimeType?.split(";")[0] === "text/markdown" ||
    type?.toLowerCase() === "markdown"

  const changes = React.useMemo(
    () =>
      selected?.content !== undefined && previous?.content !== undefined
        ? lineChanges(previous.content, selected.content)
        : undefined,
    [previous?.content, selected?.content]
  )
  const changed = changes && (changes.added.size > 0 || changes.removed > 0)
  // How long the selected version is: a reading time for prose, a line count for the rest.
  const length = React.useMemo(() => {
    const text = selected?.content
    if (text === undefined) return undefined
    if (!isMarkdown) {
      const lines = text.split("\n").length
      return `${lines} ${lines === 1 ? "line" : "lines"}`
    }
    const words = text.split(/\s+/).filter(Boolean).length
    return `${Math.max(1, Math.round(words / 230))} min read`
  }, [isMarkdown, selected?.content])
  const extension = name.includes(".")
    ? name.split(".").pop()?.toLowerCase().slice(0, 4)
    : undefined
  const canDownload = Boolean(selected?.downloadUrl) || selected?.content !== undefined

  React.useEffect(() => {
    if (!copied) return
    const timeout = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timeout)
  }, [copied])

  const select = (id: string) => {
    if (value === undefined) setOwnValue(id)
    setSwitched(true)
    setCopied(false)
    onValueChange?.(id)
  }

  const copy = async () => {
    if (selected?.content === undefined) return
    try {
      await navigator.clipboard.writeText(selected.content)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const download = () => {
    if (!selected) return
    const link = document.createElement("a")
    link.download = name
    if (selected.downloadUrl) {
      link.href = selected.downloadUrl
      link.click()
      return
    }
    if (selected.content === undefined) return
    const url = URL.createObjectURL(
      new Blob([selected.content], { type: mimeType ?? "text/plain" })
    )
    link.href = url
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  // Oldest on the left, so the switch reads the way the file grew.
  const timeline = [...versions].reverse()

  return (
    <article data-slot="artifact" className={cn("frame", className)} {...props}>
      <header className="frame-header">
        {/* The file's kind at a glance: its extension on a small ink tile, or a file glyph. */}
        {extension ? (
          <span
            aria-hidden="true"
            className="grid h-4.5 min-w-4.5 shrink-0 place-items-center rounded-[4px] bg-fg px-1 font-mono text-[10px] leading-none font-medium text-canvas"
          >
            {extension}
          </span>
        ) : (
          <span aria-hidden="true" className="grid size-4.5 shrink-0 place-items-center text-fg">
            <FileIcon className="size-4.5" />
          </span>
        )}
        <span className="shrink-0 whitespace-nowrap text-fg-muted">Wrote</span>
        <h2 data-slot="artifact-name" className="min-w-0 flex-auto truncate font-mono text-fg">
          {name}
        </h2>
        {(type || length) && (
          <Meta className="shrink-0 text-fg-muted tabular-nums max-sm:hidden">
            {type}
            {length}
          </Meta>
        )}
        {/* Icon buttons at the end sit closer to the edge, so their glyphs line up with text. */}
        <span data-slot="artifact-actions" className="-me-1.5 flex shrink-0 items-center">
          {selected?.content !== undefined && (
            <Action label={copied ? "Copied" : `Copy ${selected.label}`} onClick={copy}>
              {copied ? (
                <CheckIcon aria-hidden="true" className="size-3.5 text-fg" />
              ) : (
                <CopyIcon aria-hidden="true" className="size-3.5" />
              )}
            </Action>
          )}
          <Action
            label={`Download ${selected?.label ?? name}`}
            disabled={!canDownload}
            onClick={download}
          >
            <DownloadIcon aria-hidden="true" className="size-3.5" />
          </Action>
        </span>
      </header>

      <div className="well flex flex-col gap-2.5">
        {versions.length > 1 && (
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
            <div
              data-slot="artifact-versions"
              role="group"
              aria-label="Versions"
              className="segment no-scrollbar min-w-0 items-center overflow-x-auto"
            >
              {timeline.map((version) => {
                const active = version.id === selected?.id
                return (
                  <button
                    key={version.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => select(version.id)}
                    className={cn(
                      "relative flex h-6 shrink-0 items-center gap-1.5 px-2 text-small whitespace-nowrap outline-none",
                      "transition-colors duration-150 ease-out focus-visible:ring-2 focus-visible:ring-focus",
                      active ? "text-fg" : "text-fg-muted hover:text-fg"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`${id}-version`}
                        transition={reduceMotion ? { duration: 0 } : slide}
                        className="segment-thumb absolute inset-0 z-0"
                      />
                    )}
                    {version.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={version.imageUrl}
                        alt=""
                        className="relative z-10 size-4 rounded-[3px] object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                      />
                    )}
                    <span className="relative z-10">{version.label}</span>
                  </button>
                )
              })}
            </div>

            {changes && previous && (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      data-slot="artifact-changes"
                      type="button"
                      aria-pressed={showChanges}
                      disabled={!changed}
                      onClick={() => setShowChanges(!showChanges)}
                      className={cn(
                        "flex h-6 items-center gap-2 rounded-inner px-1.5 text-small tabular-nums outline-none",
                        "transition-[background-color,opacity] duration-150 ease-out hover:bg-surface-sunken focus-visible:ring-2 focus-visible:ring-focus disabled:pointer-events-none",
                        !showChanges && "opacity-55"
                      )}
                    />
                  }
                >
                  <span className="sr-only">Mark changes since {previous.label}: </span>
                  <span className="text-state-success">+{changes.added.size}</span>
                  <span className="text-state-error">−{changes.removed}</span>
                  <ChangeBar added={changes.added.size} removed={changes.removed} />
                </TooltipTrigger>
                <TooltipContent>
                  {changed
                    ? `${showChanges ? "Hide" : "Mark"} lines changed since ${previous.label}`
                    : `Same as ${previous.label}`}
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        )}

        {(selected?.description || selected?.by || selected?.time) && (
          <p
            data-slot="artifact-note"
            className="flex min-w-0 flex-wrap items-baseline gap-x-2 text-small leading-5 text-pretty"
          >
            {selected.description && <span className="text-fg">{selected.description}</span>}
            {(selected.by || selected.time) && (
              <Meta className="self-center text-fg-subtle tabular-nums">
                {selected.by}
                {selected.time}
              </Meta>
            )}
          </p>
        )}

        {/* The page: the document set into the well, as flat or as raised as the theme. */}
        <div
          data-slot="artifact-preview"
          className="well-inset overflow-hidden bg-(--artifact-page) shadow-(--artifact-page-edge)"
        >
          <motion.div
            key={selected?.id}
            initial={switched ? { opacity: 0, filter: "blur(2px)" } : false}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={enter}
          >
            {selected?.content !== undefined ? (
              <DocumentReader
                key={selected.id}
                name={name}
                content={selected.content}
                markdown={isMarkdown}
                added={showChanges ? changes?.added : undefined}
              />
            ) : selected?.imageUrl ? (
              <div className="grid min-h-32 place-items-center p-3">
                {/* Generated images can live on any host, and the static export can't optimise them. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selected.imageUrl}
                  alt={`Preview of ${name}, ${selected.label}`}
                  className="max-h-72 w-auto max-w-full rounded-inner object-contain outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                />
              </div>
            ) : (
              <div className="grid min-h-32 place-items-center">
                <FileIcon aria-hidden="true" className="size-6 text-fg-subtle" />
                <span className="sr-only">No preview for this version.</span>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </article>
  )
}

/** Five squares split green and red by share, like the bar on a pull request. */
function ChangeBar({ added, removed }: { added: number; removed: number }) {
  const total = added + removed
  const red = total ? Math.max(removed ? 1 : 0, Math.round((removed / total) * 5)) : 0
  const green = total ? Math.max(added ? 1 : 0, 5 - red) : 0
  return (
    <span aria-hidden="true" className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className={cn(
            "size-1.5 rounded-[1.5px]",
            i < green ? "bg-state-success" : i < green + red ? "bg-state-error" : "bg-border-strong"
          )}
        />
      ))}
    </span>
  )
}

function Action({
  label,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "children"> & {
  label: string
  children: React.ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            aria-label={label}
            {...props}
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
