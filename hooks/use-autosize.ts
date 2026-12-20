"use client"

import * as React from "react"

/**
 * Grows a textarea with its content between a minimum and maximum height.
 * Height is measured from scrollHeight, so it follows the real font metrics.
 */
export function useAutosize(
  ref: React.RefObject<HTMLTextAreaElement | null>,
  value: string,
  { minHeight = 0, maxHeight = Infinity }: { minHeight?: number; maxHeight?: number } = {}
) {
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = "auto"
    const next = Math.min(Math.max(el.scrollHeight, minHeight), maxHeight)
    el.style.height = `${next}px`
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden"
  }, [ref, value, minHeight, maxHeight])
}
