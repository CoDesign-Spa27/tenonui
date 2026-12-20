"use client"

import * as React from "react"
import GithubSlugger from "github-slugger"
import { motion, useReducedMotion } from "motion/react"
import Markdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"

import { CodeIcon, CollapseIcon, ExpandIcon, FileIcon, OutlineIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { slide } from "@/lib/motion"
import { cn } from "@/lib/utils"

const HEADINGS = "h1,h2,h3,h4,h5,h6"

type Section = { title: string; level: number }

/** Blocks the Markdown reader can mark as changed, by the source lines they came from. */
const BLOCKS = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "li",
  "pre",
  "table",
  "blockquote",
] as const

const changedBlock = cn(
  "[&_[data-changed]]:relative",
  "[&_[data-changed]]:before:absolute [&_[data-changed]]:before:inset-y-0.5 [&_[data-changed]]:before:-start-3 [&_[data-changed]]:before:w-0.5 [&_[data-changed]]:before:rounded-full [&_[data-changed]]:before:bg-state-success",
  "[&_li[data-changed]]:before:-start-8 [&_li>p[data-changed]]:before:hidden"
)

export function DocumentReader({
  content,
  name,
  markdown,
  added,
}: {
  content: string
  name: string
  /** Render a formatted reader with a source view; otherwise show numbered lines. */
  markdown: boolean
  /** 1-based lines that are new in this version; marked in the gutter. */
  added?: ReadonlySet<number>
}) {
  const [source, setSource] = React.useState(false)
  const [expanded, setExpanded] = React.useState(false)
  const [sections, setSections] = React.useState<Section[]>([])
  const documentRef = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  const reduceMotion = useReducedMotion()
  const formatted = markdown && !source

  React.useEffect(() => {
    if (!formatted) return
    const elements = documentRef.current?.querySelectorAll<HTMLElement>(HEADINGS)
    const slugger = new GithubSlugger()
    setSections(
      Array.from(elements ?? [], (el) => {
        const title = el.textContent ?? ""
        el.id = id + "-" + slugger.slug(title)
        return { title, level: Number(el.tagName[1]) }
      })
    )
  }, [content, formatted, id])

  const components = React.useMemo(() => {
    const marked: Components = {
      a: ({ href, children, title }) => (
        <a href={href?.startsWith("#") ? "#" + id + "-" + href.slice(1) : href} title={title}>
          {children}
        </a>
      ),
      // A diff fence reads like one: added lines green, removed lines red.
      code: ({ className, children, node: _node, ...props }) => {
        if (!className?.includes("language-diff") || typeof children !== "string")
          return (
            <code className={className} {...props}>
              {children}
            </code>
          )
        return (
          <code className={className} {...props}>
            {children
              .replace(/\n$/, "")
              .split("\n")
              .map((line, i) => (
                <span
                  key={i}
                  className={cn(
                    "-mx-3.5 block px-3.5",
                    line.startsWith("+") && "bg-state-success/10 text-state-success",
                    line.startsWith("-") && "bg-state-error/10 text-state-error"
                  )}
                >
                  {line || " "}
                </span>
              ))}
          </code>
        )
      },
    }
    for (const tag of BLOCKS) {
      const Block = ({
        node,
        ...props
      }: React.HTMLAttributes<HTMLElement> & {
        node?: { position?: { start: { line: number }; end: { line: number } } }
      }) => {
        const Tag = tag as React.ElementType
        const start = node?.position?.start.line ?? 0
        const end = node?.position?.end.line ?? 0
        let changed = false
        if (added?.size)
          for (let line = start; line <= end && !changed; line++) changed = added.has(line)
        return <Tag {...props} data-changed={changed || undefined} />
      }
      ;(marked as Record<string, unknown>)[tag] = Block
    }
    return marked
  }, [added, id])

  const lowest = Math.min(...sections.map((section) => section.level), 6)

  const jump = (index: number) => {
    const heading = documentRef.current?.querySelectorAll<HTMLElement>(HEADINGS)[index]
    if (!heading) return
    heading.setAttribute("tabindex", "-1")
    heading.focus({ preventScroll: true })
    heading.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" })
  }

  return (
    <div>
      <div className="flex h-9 items-center gap-1 border-b border-border px-1.5">
        {markdown && (
          <div
            data-slot="artifact-view"
            role="group"
            aria-label="View"
            className="flex items-center gap-0.5"
          >
            {([false, true] as const).map((isSource) => {
              const active = source === isSource
              return (
                <button
                  key={String(isSource)}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSource(isSource)}
                  className={cn(
                    "relative flex h-6 items-center gap-1.5 rounded-inner px-2 text-small outline-none",
                    "transition-colors duration-150 ease-out focus-visible:ring-2 focus-visible:ring-focus",
                    active ? "text-fg" : "text-fg-muted hover:text-fg"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`${id}-view`}
                      transition={reduceMotion ? { duration: 0 } : slide}
                      className="absolute inset-0 z-0 rounded-inner bg-surface-sunken"
                    />
                  )}
                  {isSource ? (
                    <CodeIcon aria-hidden="true" className="relative z-10 size-3.5" />
                  ) : (
                    <FileIcon aria-hidden="true" className="relative z-10 size-3.5" />
                  )}
                  <span className="relative z-10">{isSource ? "Source" : "Preview"}</span>
                </button>
              )
            })}
          </div>
        )}
        {!markdown && (
          <span className="px-1.5 text-small text-fg-muted tabular-nums">
            {content.split("\n").length} lines
          </span>
        )}

        <div className="ms-auto flex items-center gap-0.5">
          {formatted && sections.length > 1 && (
            <Menu>
              <MenuTrigger
                render={
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 gap-1.5 rounded-inner px-2 text-fg-muted hover:text-fg"
                  />
                }
              >
                <OutlineIcon aria-hidden="true" className="size-3.5" />
                Contents
              </MenuTrigger>
              <MenuContent side="bottom" align="end" className="w-60">
                {sections.map((section, index) => (
                  <MenuItem
                    key={index}
                    onClick={() => jump(index)}
                    style={{ paddingInlineStart: `${0.5 + (section.level - lowest) * 0.75}rem` }}
                    className={cn(section.level > lowest ? "text-fg-muted" : "text-fg")}
                  >
                    <span className="truncate">{section.title}</span>
                  </MenuItem>
                ))}
              </MenuContent>
            </Menu>
          )}
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  aria-label={expanded ? "Show less" : "Show all"}
                  aria-controls={id}
                  aria-expanded={expanded}
                  onClick={() => setExpanded(!expanded)}
                  className="size-6 shrink-0 rounded-inner p-0 text-fg-muted hover:text-fg"
                />
              }
            >
              {expanded ? (
                <CollapseIcon aria-hidden="true" className="size-3.5" />
              ) : (
                <ExpandIcon aria-hidden="true" className="size-3.5" />
              )}
            </TooltipTrigger>
            <TooltipContent>{expanded ? "Show less" : "Show all"}</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div
        data-slot="artifact-document"
        id={id}
        key={String(formatted)}
        role="region"
        aria-label={name}
        tabIndex={0}
        className={cn(
          "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset",
          expanded ? "overflow-x-auto" : "no-scrollbar scroll-fade-y max-h-96 overflow-auto"
        )}
      >
        {formatted ? (
          <div
            ref={documentRef}
            className={cn(
              "mx-auto max-w-[72ch] space-y-3 px-5 py-5 text-body leading-6 wrap-anywhere text-fg sm:px-7",
              "[&_h1]:text-xl [&_h1]:font-semibold [&_h1]:tracking-tight [&_h2]:mt-7 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:font-medium [&_h1,&_h2,&_h3]:scroll-mt-3",
              "[&_ul]:list-disc [&_ol]:list-decimal [&_li]:ms-5 [&_li]:ps-0.5 [&_li+li]:mt-1 [&_a]:underline [&_strong]:font-medium",
              // A checklist: its boxes in the list's gutter, done items muted.
              "[&_.contains-task-list]:list-none [&_.task-list-item]:ms-0 [&_.task-list-item]:ps-0",
              "[&_.task-list-item>input]:me-2 [&_.task-list-item>input]:size-3.5 [&_.task-list-item>input]:translate-y-0.5 [&_.task-list-item>input]:accent-(--fg)",
              "[&_.task-list-item:has(>input:checked)]:text-fg-muted [&_.task-list-item:has(>input:checked)]:line-through [&_.task-list-item:has(>input:checked)]:decoration-fg-subtle",
              "[&_pre]:overflow-x-auto [&_pre]:rounded-control [&_pre]:bg-[color-mix(in_oklab,var(--artifact-page),var(--fg)_4%)] [&_pre]:px-3.5 [&_pre]:py-3 [&_pre]:leading-5 [&_code]:font-mono [&_code]:text-small",
              "[&_:not(pre)>code]:rounded-[4px] [&_:not(pre)>code]:bg-[color-mix(in_oklab,var(--artifact-page),var(--fg)_6%)] [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:py-px",
              "[&_blockquote]:border-s-2 [&_blockquote]:border-border [&_blockquote]:ps-3 [&_blockquote]:text-fg-muted",
              // Tables: a quiet header row, hairlines between rows, figures lined up.
              "[&_table]:w-full [&_table]:text-small [&_table]:tabular-nums [&_thead]:text-fg-muted [&_th]:border-b [&_th]:border-border [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-start [&_th]:font-normal",
              "[&_td]:border-b [&_td]:border-border [&_td]:px-2 [&_td]:py-1.5 [&_td]:align-top [&_tr:last-child>td]:border-b-0 [&_th:first-child,&_td:first-child]:ps-0 [&_img]:max-w-full",
              changedBlock
            )}
          >
            <Markdown remarkPlugins={[remarkGfm]} skipHtml components={components}>
              {content}
            </Markdown>
          </div>
        ) : (
          <Lines content={content} added={added} />
        )}
      </div>
    </div>
  )
}

/** Numbered source lines; a new line gets the same green bar as a changed block. */
function Lines({ content, added }: { content: string; added?: ReadonlySet<number> }) {
  const lines = content.split("\n")
  const width = String(lines.length).length
  return (
    <ol className="py-2 font-mono text-small leading-5 [counter-reset:line]">
      {lines.map((line, index) => {
        const isNew = added?.has(index + 1)
        return (
          <li
            key={index}
            data-changed={isNew || undefined}
            className={cn("relative flex gap-3 pe-3", isNew && "bg-state-success/8")}
          >
            {isNew && (
              <span
                aria-hidden="true"
                className="absolute inset-y-0 start-0 w-0.5 bg-state-success"
              />
            )}
            <span
              aria-hidden="true"
              style={{ minWidth: `${width + 1}ch` }}
              className={cn(
                "shrink-0 text-end text-fg-subtle tabular-nums select-none [counter-increment:line] before:content-[counter(line)]",
                isNew && "text-state-success"
              )}
            />
            <span className="min-w-0 flex-1 whitespace-pre-wrap wrap-anywhere text-fg">
              {line}
              {index < lines.length - 1 && "\n"}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
