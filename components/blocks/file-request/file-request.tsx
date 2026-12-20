"use client"

import * as React from "react"

import {
  CircleCheckFillIcon,
  CircleDashedIcon,
  CircleDashedXIcon,
  CloseIcon,
  FileIcon,
  FolderAttachIcon,
} from "@/components/icons"
import { Button } from "@/components/ui/button"
import { DotLoader } from "@/components/ui/dot-loader"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Meta } from "@/components/ui/meta"
import { cn } from "@/lib/utils"

export type FileRequestProps = React.ComponentProps<"section"> & {
  /** The document the agent is asking for. */
  title: string
  /** Why this step needs it. */
  reason: string
  /** What the picker and the drop take, as an input's accept: ".txt,text/plain". */
  accept?: string
  /** Read or upload the file. Reject to keep it chosen and offer a retry. */
  onSubmitFile: (file: File) => Promise<void> | void
}

type Status = "waiting" | "sending" | "received" | "error"

const shimmer =
  "animate-text-shimmer bg-[linear-gradient(90deg,var(--fg-subtle)_30%,var(--fg)_50%,var(--fg-subtle)_70%)] bg-size-[200%_100%] bg-clip-text text-transparent motion-reduce:animate-none"

const arrive =
  "transition-[opacity,filter,translate] duration-300 ease-out starting:translate-y-0.5 starting:opacity-0 starting:blur-[3px] motion-reduce:transition-none"

const size = (bytes: number) =>
  bytes < 1024
    ? `${bytes} B`
    : bytes < 1024 ** 2
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / 1024 ** 2).toFixed(1)} MB`

/** The extensions in an accept string, for the hint: ".txt,text/plain" → ["TXT"]. */
const kinds = (accept?: string) =>
  (accept ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.startsWith("."))
    .map((part) => part.slice(1).toUpperCase())

/** Whether a dropped file is one the picker would have offered. */
function accepts(accept: string | undefined, file: File) {
  if (!accept) return true
  const name = file.name.toLowerCase()
  return accept.split(",").some((raw) => {
    const part = raw.trim().toLowerCase()
    if (part.startsWith(".")) return name.endsWith(part)
    if (part.endsWith("/*")) return file.type.startsWith(part.slice(0, -1))
    return file.type === part
  })
}

const headline: Record<Status, string> = {
  waiting: "Needs a file",
  sending: "Attaching",
  received: "File received",
  error: "Couldn't attach",
}

export function FileRequest({
  title,
  reason,
  accept,
  onSubmitFile,
  className,
  ...props
}: FileRequestProps) {
  const [file, setFile] = React.useState<File>()
  const [status, setStatus] = React.useState<Status>("waiting")
  const [over, setOver] = React.useState(false)
  const [wrong, setWrong] = React.useState<string>()
  const input = React.useRef<HTMLInputElement>(null)
  const busy = React.useRef(false)
  const types = kinds(accept)

  const take = (next?: File) => {
    if (!next) return
    if (!accepts(accept, next)) {
      setWrong(next.name)
      return
    }
    setWrong(undefined)
    setFile(next)
    setStatus("waiting")
  }

  const submit = async () => {
    if (!file || busy.current) return
    busy.current = true
    setStatus("sending")
    try {
      await onSubmitFile(file)
      setStatus("received")
    } catch {
      setStatus("error")
    } finally {
      busy.current = false
    }
  }

  return (
    <section
      data-slot="file-request"
      data-status={status}
      aria-label={title}
      aria-busy={status === "sending" || undefined}
      className={cn("frame", className)}
      {...props}
    >
      <header className="frame-header">
        <FolderAttachIcon aria-hidden="true" className="size-4.5 shrink-0" />
        <h2 data-slot="file-request-title" className="min-w-0 flex-1 truncate">
          {title}
        </h2>
        <span
          key={status}
          data-slot="file-request-status"
          role="status"
          className={cn(
            "flex shrink-0 items-center gap-1.5 whitespace-nowrap",
            arrive,
            status === "error" ? "text-fg" : "text-fg-muted"
          )}
        >
          {headline[status]}
          {status === "received" ? (
            <CircleCheckFillIcon aria-hidden="true" className="size-3.5 text-state-success" />
          ) : status === "error" ? (
            <CircleDashedXIcon aria-hidden="true" className="size-3.5 text-state-error" />
          ) : status === "sending" ? (
            <DotLoader aria-hidden="true" className="size-3.5" />
          ) : (
            <CircleDashedIcon aria-hidden="true" className="size-3.5" />
          )}
        </span>
      </header>

      <div className="well flex flex-col gap-2.5">
        <p
          data-slot="file-request-reason"
          className="text-small leading-5 text-pretty text-fg-muted"
        >
          {reason}
        </p>

        <input
          hidden
          type="file"
          ref={input}
          accept={accept}
          onChange={(event) => {
            take(event.target.files?.[0])
            event.target.value = ""
          }}
        />

        {file ? (
          // The file, once chosen: what it is, and the one step left.
          <div
            key={file.name + file.size}
            data-slot="file-request-file"
            className={cn(
              "well-inset flex min-h-11 min-w-0 items-center gap-2.5 bg-surface-sunken py-1.5 ps-2.5 pe-1.5",
              arrive
            )}
          >
            <FileIcon aria-hidden="true" className="size-4.5 shrink-0 text-fg" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span
                className={cn(
                  "truncate text-small leading-5",
                  status === "sending" ? shimmer : "text-fg"
                )}
              >
                {file.name}
              </span>
              <Meta className="text-caption leading-4 text-fg-subtle tabular-nums">
                {size(file.size)}
                {status === "received" && "the agent has it"}
              </Meta>
            </span>
            {status !== "received" && (
              <>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        data-slot="file-request-clear"
                        aria-label="Choose another file"
                        disabled={status === "sending"}
                        onClick={() => {
                          setFile(undefined)
                          setStatus("waiting")
                        }}
                        className="size-6 shrink-0 rounded-inner p-0 text-fg-muted hover:text-fg"
                      />
                    }
                  >
                    <CloseIcon aria-hidden="true" className="size-3.5" />
                  </TooltipTrigger>
                  <TooltipContent>Choose another file</TooltipContent>
                </Tooltip>
                <Button
                  data-slot="file-request-attach"
                  variant="secondary"
                  size="sm"
                  disabled={status === "sending"}
                  onClick={submit}
                >
                  {status === "error" ? "Try again" : "Attach file"}
                </Button>
              </>
            )}
          </div>
        ) : (
          // Drop it here, or click to choose: the whole well is the target.
          <button
            type="button"
            data-slot="file-request-drop"
            onClick={() => input.current?.click()}
            onDragOver={(event) => {
              event.preventDefault()
              setOver(true)
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(event) => {
              event.preventDefault()
              setOver(false)
              take(event.dataTransfer.files?.[0])
            }}
            className={cn(
              "group/drop well-inset flex min-h-20 min-w-0 flex-col items-center justify-center gap-1 border border-dashed px-3 py-3 text-center outline-none",
              "transition-[background-color,border-color,scale] duration-200 ease-out focus-visible:ring-2 focus-visible:ring-focus motion-reduce:transition-none",
              over
                ? "scale-[1.01] border-fg-muted bg-surface-sunken"
                : "border-border-strong bg-surface-sunken/50 hover:border-fg-subtle hover:bg-surface-sunken"
            )}
          >
            <span className="text-small leading-5 text-fg">
              {over ? "Drop to choose it" : "Drop a file here, or choose one"}
            </span>
            {types.length > 0 && (
              <span className="flex flex-wrap justify-center gap-1">
                {types.map((type) => (
                  <span
                    key={type}
                    data-slot="file-request-type"
                    className="chip bg-surface font-mono shadow-elevation-sm"
                  >
                    {type}
                  </span>
                ))}
              </span>
            )}
          </button>
        )}

        {wrong && !file && (
          <p role="alert" className={cn("text-small leading-5 text-fg-muted", arrive)}>
            <span className="text-state-error">{wrong} isn&apos;t a file this step takes.</span>{" "}
            {types.length > 0 && `Choose a ${types.join(" or ")} file.`}
          </p>
        )}
        {status === "error" && (
          <p
            data-slot="file-request-error"
            role="alert"
            className={cn("text-small leading-5 text-fg-muted", arrive)}
          >
            <span className="text-state-error">It couldn&apos;t be attached.</span> Try again, or
            choose another file.
          </p>
        )}
      </div>
    </section>
  )
}
