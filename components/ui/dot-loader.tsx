import * as React from "react"

import { cn } from "@/lib/utils"

// 6x6 grid on a 13-unit tile; the four corners are omitted so the grid
// follows the tile's rounding.
const COLUMNS = [1.6, 3.567, 5.533, 7.5, 9.467, 11.433]
const ROWS = [1.6, 3.6, 5.6, 7.6, 9.6, 11.5]
const STEP_MS = 90

const DOTS = ROWS.flatMap((cy, row) =>
  COLUMNS.flatMap((cx, col) => {
    const corner = (row === 0 || row === 5) && (col === 0 || col === 5)
    return corner ? [] : [{ cx, cy, diagonal: row + col }]
  })
)

type DotLoaderProps = React.ComponentProps<"svg"> & {
  /** Accessible label announced to screen readers. */
  label?: string
}

function DotLoader({ className, label = "Loading", ...props }: DotLoaderProps) {
  return (
    <svg
      data-slot="dot-loader"
      role="status"
      aria-label={label}
      viewBox="0 0 13 13"
      className={cn("size-4 shrink-0 [--dot-tile:var(--color-loader-tile)]", className)}
      {...props}
    >
      <rect width="13" height="13" rx="4.33" fill="var(--dot-tile)" />
      {DOTS.map(({ cx, cy, diagonal }) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r={0.55}
          // Static frame for reduced motion: the band rests top-left.
          fill={diagonal <= 4 ? "var(--loader-lit)" : "var(--loader-rest)"}
          className="motion-safe:animate-dot-shimmer"
          style={{ animationDelay: `${diagonal * STEP_MS}ms` }}
        />
      ))}
    </svg>
  )
}

export { DotLoader, type DotLoaderProps }
