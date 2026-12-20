import * as React from "react"

/*
 * The motion every component shares. CSS has the same values as theme tokens, so a curve reads
 * the same whichever one draws it:
 *
 *   easeOut   --ease-out        things arriving or leaving
 *   easeInOut --ease-in-out     something already on screen moving elsewhere
 *   expo      --ease-resize     anything changing size (equal to --ease-out-expo)
 *
 * Nothing here bounces: this is a crisp tool, and overshoot is saved for what you just set.
 */
export const easeOut = [0.23, 1, 0.32, 1] as const
export const easeInOut = [0.77, 0, 0.175, 1] as const
export const expo = [0.19, 1, 0.22, 1] as const

/** A panel opening, a list growing, a card fitting new content. CSS: `duration-300 ease-resize`. */
export const resize = { duration: 0.3, ease: expo } as const

/** Something arriving: a row, a chip, a swapped icon. CSS: `duration-200 ease-out`. */
export const enter = { duration: 0.2, ease: easeOut } as const

/** Something leaving: quicker than it came, still on an ease-out so it starts at once. */
export const exit = { duration: 0.15, ease: easeOut } as const

/** Something on screen moving to a new place: a tab pill, a thumb, a reordered row. */
export const slide = { type: "spring", visualDuration: 0.3, bounce: 0 } as const

/**
 * A box's own height, kept current as its content changes. Pair it with Motion to animate a
 * card that grows or shrinks as rows stream in or a state swaps its body:
 *
 *   const [ref, height] = useContentHeight<HTMLDivElement>()
 *   <motion.div initial={false} animate={{ height: height ?? "auto" }} transition={resize}
 *     className="overflow-hidden">
 *     <div ref={ref}>…</div>
 *   </motion.div>
 */
export function useContentHeight<T extends HTMLElement>() {
  const ref = React.useRef<T>(null)
  const [height, setHeight] = React.useState<number>()
  React.useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) =>
      setHeight(entry.borderBoxSize[0]?.blockSize ?? element.offsetHeight)
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return [ref, height] as const
}
