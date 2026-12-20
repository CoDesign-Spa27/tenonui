import * as React from "react"

import { cn } from "@/lib/utils"

/** What a line of facts is split on when it's given as text, such as "Notion · edited 2h ago". */
const SEPARATOR = /\s+·\s+/

/** Every fact as its own piece: text is split at its dots, and empty pieces are dropped. */
function piecesOf(children: React.ReactNode) {
  return React.Children.toArray(children).flatMap((child) =>
    typeof child === "string" ? child.split(SEPARATOR).filter((text) => text.trim()) : [child]
  )
}

type MetaProps = React.ComponentProps<"span"> & {
  /** Let the facts wrap onto more lines instead of the last one truncating. */
  wrap?: boolean
}

function Meta({ wrap = false, className, children, ...props }: MetaProps) {
  const pieces = piecesOf(children)
  if (!pieces.length) return null
  return (
    <span
      data-slot="meta"
      className={cn(
        "inline-flex min-w-0 max-w-full items-center gap-x-1.5",
        wrap ? "flex-wrap" : "flex-nowrap",
        className
      )}
      {...props}
    >
      {pieces.map((piece, index) => (
        <React.Fragment key={index}>
          {index > 0 && (
            <>
              <MetaDivider />
            </>
          )}
          <span
            className={
              wrap || index < pieces.length - 1
                ? "inline-flex shrink-0 items-center gap-1"
                : "min-w-0 truncate"
            }
          >
            {piece}
          </span>
        </React.Fragment>
      ))}
    </span>
  )
}

/** The hairline between two facts, for lines that place their own pieces. */
function MetaDivider({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <>
      <span
        aria-hidden="true"
        data-slot="meta-divider"
        className={cn(
          "inline-block h-[0.75em] w-px shrink-0 rounded-full bg-current align-middle opacity-30",
          className
        )}
        {...props}
      />
      <span className="sr-only">, </span>
    </>
  )
}

export { Meta, MetaDivider, type MetaProps }
