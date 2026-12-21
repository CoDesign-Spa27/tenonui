import * as React from "react"

import { cn } from "@/lib/utils"

export type IconProps = React.SVGProps<SVGSVGElement>

// Each icon keeps its own stroke; --icon-weight scales them all together (the design system's
// icon weight), so a heavier set stays in proportion.
function Icon({
  className,
  children,
  viewBox = "0 0 24 24",
  strokeWidth = 1.5,
  style,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      style={{ strokeWidth: `calc(${strokeWidth} * var(--icon-weight, 1))`, ...style }}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cn("size-4.5 shrink-0", className)}
      {...props}
    >
      {children}
    </svg>
  )
}

/** Send. Drawn on a 34px box: the 24px glyph rotated -45deg, per the composer spec. */
export function SendIcon({ className, ...props }: IconProps) {
  return (
    <Icon viewBox="0 0 34 34" className={cn("size-[22px]", className)} {...props}>
      <path d="M9.71536 13.2381L18.7946 10.2116C22.8675 8.85398 25.0878 11.0743 23.7302 15.1472L20.7038 24.2265C18.6673 30.3359 15.3368 30.3288 13.3074 24.2265L12.6993 22.388C12.5438 21.9213 12.0276 21.4051 11.5609 21.2496L9.71536 20.6344C3.61302 18.605 3.61302 15.2675 9.71536 13.2381Z" />
      <path d="M12.3315 21.6094L22.9707 10.9707" strokeWidth={2} opacity={0.34} />
    </Icon>
  )
}

export function StopIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={cn("size-4.5 shrink-0", className)}
      {...props}
    >
      <rect x="7" y="7" width="10" height="10" rx="2.5" fill="currentColor" />
    </svg>
  )
}

/** The rounded-square badge with a double chevron, used at the end of select chips. */
export function ChevronsBadgeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <path d="m9 8.5 3 3 3-3M9 12.5l3 3 3-3" />
    </Icon>
  )
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m15 18-6-6 6-6" />
    </Icon>
  )
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m9 18 6-6-6-6" />
    </Icon>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M20 6 9 17l-5-5" />
    </Icon>
  )
}

const LOCK_SHACKLE = { locked: 1, ajar: 0.87, open: 0.74 } as const

export type LockState = keyof typeof LOCK_SHACKLE

export function LockIcon({ state = "locked", ...props }: IconProps & { state?: LockState }) {
  return (
    <Icon data-state={state} {...props}>
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path
        d="M7 11V7a5 5 0 0 1 10 0v4"
        pathLength={1}
        strokeDasharray={`${LOCK_SHACKLE[state]} 1`}
        className="transition-[stroke-dasharray] duration-[240ms] ease-out motion-reduce:transition-none"
      />
      <path
        d="M12 15.5v2"
        opacity={state === "locked" ? 1 : 0}
        className="transition-opacity duration-[240ms] ease-out motion-reduce:transition-none"
      />
    </Icon>
  )
}

export function CheckBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-4 shrink-0 place-items-center rounded-[5px] bg-brand text-white",
        "transition-[scale,opacity] duration-150 ease-out starting:scale-50 starting:opacity-0 motion-reduce:transition-none",
        className
      )}
      {...props}
    >
      <CheckIcon className="size-2.5 stroke-[3.5] text-white" />
    </span>
  )
}

export function LockOpenIcon(props: IconProps) {
  return <LockIcon state="open" {...props} />
}

export function FolderAttachIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M10 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v3" />
      <path d="M14 13v5.5a2.5 2.5 0 0 0 5 0V12a1.5 1.5 0 0 0-3 0v6" />
    </Icon>
  )
}

export function FolderListIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v3" />
      <path d="M15 14h7M15 17h7M17 20h5" />
    </Icon>
  )
}

export function FolderOpenIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2" />
    </Icon>
  )
}

export function FolderPlusIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v4" />
      <path d="M18 14v6M15 17h6" />
    </Icon>
  )
}

export function BranchIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="5" cy="6" r="3" />
      <path d="M5 9v12" />
      <circle cx="19" cy="18" r="3" />
      <path d="m15 9-3-3 3-3" />
      <path d="M12 6h5a2 2 0 0 1 2 2v7" />
    </Icon>
  )
}

export function PlusCircleIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v8M8 12h8" />
    </Icon>
  )
}

/** A panel with its left column marked: shows or hides a sidebar. */
export function PanelLeftIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M9 4v16" />
    </Icon>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M18 6 6 18M6 6l12 12" />
    </Icon>
  )
}

export function CopyIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="8" y="8" width="13" height="13" rx="2.5" />
      <path d="M16 8V5.5A2.5 2.5 0 0 0 13.5 3h-8A2.5 2.5 0 0 0 3 5.5v8A2.5 2.5 0 0 0 5.5 16H8" />
    </Icon>
  )
}

/** Good answer: a thumb up. */
export function ThumbUpIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7 10v12" />
      <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
    </Icon>
  )
}

/** Bad answer: a thumb down. */
export function ThumbDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M17 14V2" />
      <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
    </Icon>
  )
}

export function FileIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    </Icon>
  )
}

export function AskIcon(props: IconProps) {
  return (
    <Icon {...props}>
      {/* Bubble is drawn around (10, 10); shift it onto the 24px center. */}
      <g transform="translate(2 2)">
        <path d="M10 2a8 8 0 1 1-3.613 15.14l-.121-.065-3.645.91a.5.5 0 0 1-.62-.441v-.082l.014-.083.91-3.644-.063-.12a7.95 7.95 0 0 1-.83-2.887l-.025-.382L2 10a8 8 0 0 1 8-8Zm.5 9h-3l-.09.008a.5.5 0 0 0 0 .984L7.5 12h3l.09-.008a.5.5 0 0 0 0-.984L10.5 11Zm2-3h-5l-.09.008a.5.5 0 0 0 0 .984L7.5 9h5l.09-.008a.5.5 0 0 0 0-.984L12.5 8Z" />
      </g>
    </Icon>
  )
}

/** Code mode: angle brackets around a slash. */
export function CodeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5.5l-3 13" />
    </Icon>
  )
}

/** Plan mode: a checklist, the first step ticked. */
export function PlanIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m3.5 6.5 1.5 1.5 3-3M11 7h9.5M11 12h9.5M11 17h9.5M4.5 12h2M4.5 17h2" />
    </Icon>
  )
}

/** Subagents: one agent at the top, handing work down to three beside each other. */
export function AgentsIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="5.5" r="2.5" />
      <path d="M12 8v8M12 11.5c-4.5 0-6.5 1.5-6.5 4.5M12 11.5c4.5 0 6.5 1.5 6.5 4.5" />
      <circle cx="5.5" cy="18.25" r="2.25" />
      <circle cx="12" cy="18.25" r="2.25" />
      <circle cx="18.5" cy="18.25" r="2.25" />
    </Icon>
  )
}

/** Neutral model mark for demos. Real products pass their own provider logo. */
/** Thinking: rays around a small core, a mind at work. */
export function ThinkingIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4" />
      <circle cx="12" cy="12" r="3" />
    </Icon>
  )
}

export function MemoryIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M15.5 11.5V20l-5.25-3.5L5 20V5.5a2 2 0 0 1 2-2h4" />
      <path d="M18 2.5c.3 1.7 1.3 2.7 3 3-1.7.3-2.7 1.3-3 3-.3-1.7-1.3-2.7-3-3 1.7-.3 2.7-1.3 3-3Z" />
    </Icon>
  )
}

/** Replay: an arrow circling back to its start. Follows Lucide's rotate-ccw (ISC). */
export function ReplayIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </Icon>
  )
}

export function SparkIcon(props: IconProps) {
  const cells = [3, 9.25, 15.5]
  return (
    <Icon {...props} stroke="none">
      {cells.flatMap((y, row) =>
        cells.map((x, col) => (
          <rect
            key={`${row}-${col}`}
            x={x}
            y={y}
            width="5.5"
            height="5.5"
            rx="1.6"
            fill="currentColor"
            opacity={row === col ? 1 : 0.3}
          />
        ))
      )}
    </Icon>
  )
}

/** Terminal: a prompt and a cursor line. Follows Lucide's terminal (ISC). */
export function TerminalIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m4 17 6-6-6-6M12 19h8" />
    </Icon>
  )
}

/** Edit: a pen over a line. Follows Lucide's pen-line (ISC). */
export function EditIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 20h9" />
      <path d="M16.4 3.6a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z" />
    </Icon>
  )
}

export function EditFillIcon(props: IconProps) {
  return (
    <Icon fill="currentColor" strokeWidth={1} {...props}>
      <path d="M14.6 5.6l3.8 3.8L8.5 19.3l-5.1 1.3 1.3-5.1Z" />
      <path d="M16 4.2l1-1a2 2 0 0 1 2.8 0l1 1a2 2 0 0 1 0 2.8l-1 1Z" />
    </Icon>
  )
}

/** Search: a lens. Follows Lucide's search (ISC). */
export function SearchIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </Icon>
  )
}

/** Alert: an exclamation in a circle. Follows Lucide's circle-alert (ISC). */
export function AlertIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </Icon>
  )
}

/** Stopped: a square in a circle. Follows Lucide's circle-stop (ISC). */
export function StopCircleIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="10" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
    </Icon>
  )
}

/** Permission: a shield with an exclamation, for a call waiting on the person. */
export function ShieldIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 21s7-3.2 7-9V5.5L12 3 5 5.5V12c0 5.8 7 9 7 9Z" />
      <path d="M12 8v4M12 15.5h.01" />
    </Icon>
  )
}

/** Open in a new tab: an arrow leaving its box. Follows Lucide's external-link (ISC). */
export const categoryGlyphs = {
  conversation: {
    shape:
      "M7 4h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-5l-4.2 3.4a.5.5 0 0 1-.8-.4v-3a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z",
    detail: "M8.5 9h7M8.5 12h4",
  },
  activity: {
    shape: "M8.5 3.5h7a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5h-7a5 5 0 0 1-5-5v-7a5 5 0 0 1 5-5Z",
    detail: "M7.5 12h2l1.5-3.5 2 7 1.5-3.5h2",
  },
  review: {
    shape:
      "M10.9 3.4a3 3 0 0 1 2.2 0l5 2A2 2 0 0 1 19.5 7.3v4.2c0 4-2.8 7.2-6.8 8.9a1.8 1.8 0 0 1-1.4 0c-4-1.7-6.8-4.9-6.8-8.9V7.3a2 2 0 0 1 1.4-1.9Z",
    detail: "m9 12 2 2 4-4",
  },
  output: {
    shape:
      "M8 3.5h5.2a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V17.5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3Z",
    detail: "M9 13h6M9 16.5h3.5",
  },
} as const

export type CategoryGlyph = keyof typeof categoryGlyphs

export function CategoryIcon({
  glyph,
  solid,
  ...props
}: IconProps & { glyph: CategoryGlyph; solid?: boolean }) {
  const { shape, detail } = categoryGlyphs[glyph]
  const mask = React.useId()
  if (!solid) {
    return (
      <Icon strokeWidth={1.75} {...props}>
        <path d={shape} />
        <path d={detail} />
      </Icon>
    )
  }
  return (
    <Icon strokeWidth={1.75} {...props}>
      <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="white" stroke="none" />
        <path d={detail} stroke="black" />
      </mask>
      <path d={shape} fill="currentColor" mask={`url(#${mask})`} />
    </Icon>
  )
}

export function UserIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="8.5" r="3.75" />
      <path d="M4.75 20c.9-3.6 3.86-5.75 7.25-5.75s6.35 2.15 7.25 5.75" />
    </Icon>
  )
}

export function MailIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m3.5 7.5 7.38 5.07a2 2 0 0 0 2.24 0L20.5 7.5" />
    </Icon>
  )
}

export function ExternalIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </Icon>
  )
}

/** The dashed ring: eight short arcs, one on each compass point. */
const dashedRing =
  "M20.93 10.9A9 9 0 0 1 20.93 13.1M19.09 17.54A9 9 0 0 1 17.54 19.09M13.1 20.93A9 9 0 0 1 10.9 20.93M6.46 19.09A9 9 0 0 1 4.91 17.54M3.07 13.1A9 9 0 0 1 3.07 10.9M4.91 6.46A9 9 0 0 1 6.46 4.91M10.9 3.07A9 9 0 0 1 13.1 3.07M17.54 4.91A9 9 0 0 1 19.09 6.46"

/** To do: an empty ring. */
export function CircleIcon(props: IconProps) {
  return (
    <Icon strokeWidth={2} {...props}>
      <circle cx="12" cy="12" r="9" />
    </Icon>
  )
}

/** Not started yet: the ring, dashed. */
export function CircleDashedIcon(props: IconProps) {
  return (
    <Icon strokeWidth={2} {...props}>
      <path d={dashedRing} />
    </Icon>
  )
}

/** Under way: an arrow entering a ring that is half drawn. */
export function CircleArrowIcon(props: IconProps) {
  return (
    <Icon strokeWidth={2} {...props}>
      <path d="M12 3A9 9 0 0 0 12 21" />
      <path d="M17.54 4.91A9 9 0 0 1 19.09 6.46M20.93 10.9A9 9 0 0 1 20.93 13.1M19.09 17.54A9 9 0 0 1 17.54 19.09" />
      <path d="M8 12h8M13 9l3 3-3 3" />
    </Icon>
  )
}

/** Part way: the ring, filling clockwise from the top. `value` runs from 0 to 1. */
export function CircleProgressIcon({ value = 0.5, ...props }: IconProps & { value?: number }) {
  const turn = Math.min(Math.max(value, 0), 0.999) * 2 * Math.PI
  const x = 12 + 5.5 * Math.sin(turn)
  const y = 12 - 5.5 * Math.cos(turn)
  return (
    <Icon strokeWidth={2} {...props}>
      <circle cx="12" cy="12" r="9" />
      {value > 0 && (
        <path
          fill="currentColor"
          stroke="none"
          d={`M12 12V6.5A5.5 5.5 0 ${value > 0.5 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}Z`}
        />
      )}
    </Icon>
  )
}

/** Dropped: a ring struck through. */
export function CircleSlashIcon(props: IconProps) {
  return (
    <Icon strokeWidth={2} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M18.36 5.64 5.64 18.36" />
    </Icon>
  )
}

/** Done: a check in a ring. */
export function CircleCheckIcon(props: IconProps) {
  return (
    <Icon strokeWidth={2} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.25 2.25 2.5 4.75-5.5" />
    </Icon>
  )
}

export function CircleCheckFillIcon(props: IconProps) {
  const id = React.useId()
  return (
    <Icon stroke="none" {...props}>
      <mask id={id}>
        <rect width="24" height="24" fill="white" />
        <path
          d="m8 12.4 2.6 2.75L16 9.25"
          fill="none"
          stroke="black"
          strokeWidth={2.25}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <circle cx="12" cy="12" r="10" fill="currentColor" mask={`url(#${id})`} />
    </Icon>
  )
}

/** Cleared to go, not yet done: a check in the dashed ring. */
export function CircleDashedCheckIcon(props: IconProps) {
  return (
    <Icon strokeWidth={2} {...props}>
      <path d={dashedRing} />
      <path d="m8.5 12.25 2.25 2.5 4.75-5.5" />
    </Icon>
  )
}

/** Never finished: a cross in the dashed ring. */
export function CircleDashedXIcon(props: IconProps) {
  return (
    <Icon strokeWidth={2} {...props}>
      <path d={dashedRing} />
      <path d="m9.5 9.5 5 5M14.5 9.5l-5 5" />
    </Icon>
  )
}

/** Held: two bars in the ring, for a step stopped part way. */
export function CirclePauseIcon(props: IconProps) {
  return (
    <Icon strokeWidth={2} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 9.5v5M14 9.5v5" />
    </Icon>
  )
}

/** Pause: two bars. */
export function PauseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="6.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none" />
      <rect x="14" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none" />
    </Icon>
  )
}

/** Resume: a rounded play triangle. */
export function PlayIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path
        d="M8 5.6v12.8a1 1 0 0 0 1.52.85l10.2-6.4a1 1 0 0 0 0-1.7L9.52 4.75A1 1 0 0 0 8 5.6Z"
        fill="currentColor"
        stroke="none"
      />
    </Icon>
  )
}

/** A microphone: the capsule, its cradle and the stand. */
export function MicIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 2.75a3 3 0 0 0-3 3V12a3 3 0 0 0 6 0V5.75a3 3 0 0 0-3-3Z" />
      <path d="M18.5 10.5V12a6.5 6.5 0 0 1-13 0v-1.5M12 18.5v2.75" />
    </Icon>
  )
}

/** The microphone, struck through: muted. */
export function MicOffIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M15 9.4V5.75a3 3 0 0 0-5.7-1.3M9 9v3a3 3 0 0 0 5.1 2.1" />
      <path d="M18.5 10.5V12a6.5 6.5 0 0 1-1.1 3.6M15.9 17.2A6.5 6.5 0 0 1 5.5 12v-1.5M12 18.5v2.75M3.5 3.5l17 17" />
    </Icon>
  )
}

/** Wrap: a line that runs to the edge and turns back under itself. */
export function WrapIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3.5 6h17M3.5 12h13.5a3.5 3.5 0 0 1 0 7H12.5M3.5 18h5" />
      <path d="m14.5 16.5-2 2.5 2 2.5" />
    </Icon>
  )
}

/** Drag handle: two columns of three dots. */
export function GripIcon(props: IconProps) {
  return (
    <Icon strokeWidth={2.25} {...props}>
      <path d="M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01" />
    </Icon>
  )
}

/** Priority: a pennant on a pole. */
export function FlagIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5 21V4M5 4h11.5l-2.5 4 2.5 4H5" />
    </Icon>
  )
}

/** Waits for another task: two links of a chain. */
export function LinkIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />
    </Icon>
  )
}

/** Download: an arrow dropping onto a tray. */
export function DownloadIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19.5h14" />
    </Icon>
  )
}

/** Open wider: two corners pulled outward. */
export function ExpandIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M14.5 4H20v5.5M20 4l-6 6M9.5 20H4v-5.5M4 20l6-6" />
    </Icon>
  )
}

/** Back to compact: two corners pushed inward. */
export function CollapseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M20 4l-6 6m0-5v5h5M4 20l6-6m0 5v-5H5" />
    </Icon>
  )
}

/** A document outline: headings at two depths. */
export function OutlineIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 6h16M8 12h12M8 18h12" />
    </Icon>
  )
}

/** Go back: an arrow curling back to a saved point. */
export function GoBackIcon(props: IconProps) {
  return (
    <Icon strokeWidth={2} {...props}>
      <rect x="2.5" y="8.5" width="7" height="7" rx="2" fill="currentColor" stroke="none" />
      <path d="M21.5 20.5c0-4.7-3.8-8.5-8.5-8.5h-0.5" />
      <path d="m15.5 8.5-3.5 3.5 3.5 3.5" />
    </Icon>
  )
}

/** Bring back: an arrow curling forward to a point that was undone. */
export function BringBackIcon(props: IconProps) {
  return (
    <Icon strokeWidth={2} {...props}>
      <rect
        x="15"
        y="9"
        width="6"
        height="6"
        rx="1.75"
        strokeWidth={1.75}
        strokeDasharray="2 1.75"
      />
      <path d="M2.5 20.5c0-4.7 3.8-8.5 8.5-8.5h0.5" />
      <path d="m8.5 8.5 3.5 3.5-3.5 3.5" />
    </Icon>
  )
}

/** You're here: the point, ringed. */
export function HereIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="9" y="9" width="6" height="6" rx="1.75" fill="currentColor" stroke="none" />
      <rect x="4.75" y="4.75" width="14.5" height="14.5" rx="4.5" opacity={0.45} />
    </Icon>
  )
}

/** Memory: a pin holding something in place for later. */
export function PinIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M9 3.5h6l-1 5.5 3 2.75V14H7v-2.25L10 9z" />
      <path d="M12 14v6.5" />
    </Icon>
  )
}

/** Introduction: an open book. */
export function BookIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 6.5c-1.7-1.3-4.2-2-7.5-2v13c3.3 0 5.8.7 7.5 2 1.7-1.3 4.2-2 7.5-2v-13c-3.3 0-5.8.7-7.5 2Z" />
      <path d="M12 6.5v13" />
    </Icon>
  )
}

/** Every component: four tiles. */
export function GridIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.75" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.75" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.75" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.75" />
    </Icon>
  )
}

/** The design system: a palette with three wells of paint. */
export function PaletteIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.1 0 1.75-.8 1.75-1.7 0-.5-.2-.9-.45-1.25-.3-.35-.45-.75-.45-1.2 0-.95.75-1.6 1.7-1.6h1.95A4 4 0 0 0 20.5 10.8C20.5 6.7 16.7 3.5 12 3.5Z" />
      <circle cx="7.75" cy="11.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="10.5" cy="7.75" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="8" r="1" fill="currentColor" stroke="none" />
    </Icon>
  )
}

/** The MCP server: a plug. */
export function PlugIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M9 3.5v4M15 3.5v4M6.5 7.5h11v3a5.5 5.5 0 0 1-11 0v-3ZM12 16v4.5" />
    </Icon>
  )
}

/** Pricing: a price tag. */
export function TagIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3.5 12.3V4.75c0-.7.55-1.25 1.25-1.25h7.55c.33 0 .65.13.88.37l7.25 7.25a1.25 1.25 0 0 1 0 1.77l-7.53 7.53a1.25 1.25 0 0 1-1.77 0l-7.25-7.25a1.25 1.25 0 0 1-.38-.88Z" />
      <circle cx="8.25" cy="8.25" r="1.25" />
    </Icon>
  )
}

/** A preview: an eye. */
export function EyeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2.75 12c1.9-4 5.2-6.25 9.25-6.25S19.35 8 21.25 12c-1.9 4-5.2 6.25-9.25 6.25S4.65 16 2.75 12Z" />
      <circle cx="12" cy="12" r="2.75" />
    </Icon>
  )
}
