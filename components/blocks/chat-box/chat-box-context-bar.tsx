"use client"

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { motion, useReducedMotion } from "motion/react"
import * as React from "react"

import { PlusCircleIcon } from "@/components/icons"
import { enter } from "@/lib/motion"
import { cn } from "@/lib/utils"

function ChatBoxContextBar({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof motion.div>, "children"> & { children?: React.ReactNode }) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.div
      data-slot="chat-box-context-bar"
      // A short drop is enough to read as coming out from under the panel.
      initial={reduceMotion ? { opacity: 0 } : { y: -8, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={enter}
      className={cn(
        // Compact tucks it under the panel, set in from each side; Soft and Layered run it the
        // box's full width, on the tray. Its corners stay concentric with the chips 8px in.
        "flex w-[calc(100%-var(--chat-bar-inset)*2)] items-center justify-between gap-2 rounded-b-(--chat-bar-radius) bg-(--chat-bar-fill) p-2 @max-lg/chat-box:w-[calc(100%-min(var(--chat-bar-inset),12px)*2)]",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  )
}

function ChatBoxContextGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-box-context-group"
      className={cn(
        // Like the toolbar: the first group scrolls sideways when the bar is narrow,
        // the last keeps its place at the end.
        "flex shrink-0 items-center gap-2",
        "not-last:min-w-0 not-last:shrink not-last:overflow-x-auto not-last:no-scrollbar not-last:-m-1 not-last:p-1",
        "@max-lg/chat-box:not-last:pe-6 @max-lg/chat-box:not-last:[mask-image:linear-gradient(to_left,transparent,black_24px)]",
        className
      )}
      {...props}
    />
  )
}

type ChatBoxChipProps = ButtonPrimitive.Props & {
  icon?: React.ReactNode
  /** Small label stacked above the value, for chips that carry a typed value. */
  eyebrow?: React.ReactNode
}

function ChatBoxChip({ className, icon, eyebrow, children, ...props }: ChatBoxChipProps) {
  return (
    <ButtonPrimitive
      data-slot="chat-box-chip"
      className={cn(
        "inline-flex h-control-md shrink-0 items-center gap-1 rounded-control bg-surface p-1 pe-2 text-small text-fg shadow-elevation-sm [&>svg]:size-4 outline-none select-none",
        "transition-[box-shadow,background-color] duration-150 ease-out",
        "hover:bg-panel",
        "data-popup-open:bg-surface",
        "data-disabled:pointer-events-none data-disabled:opacity-40",
        className
      )}
      {...props}
    >
      {icon}
      {eyebrow ? (
        <span className="flex flex-col items-start -my-0.5">
          <span className="text-small leading-[13px]">{children}</span>
        </span>
      ) : (
        children
      )}
    </ButtonPrimitive>
  )
}

function ChatBoxAddContext({
  className,
  "aria-label": ariaLabel = "Add context",
  ...props
}: ButtonPrimitive.Props) {
  return (
    <ButtonPrimitive
      data-slot="chat-box-add-context"
      aria-label={ariaLabel}
      className={cn(
        "grid size-control-md shrink-0 place-items-center rounded-full text-brand outline-none",
        "transition-[scale,color] duration-150 ease-out hover:text-brand-strong active:scale-[0.97]",
        "focus-visible:ring-2 focus-visible:ring-focus motion-reduce:active:scale-100",
        "data-popup-open:text-brand-strong data-disabled:pointer-events-none data-disabled:opacity-40",
        className
      )}
      {...props}
    >
      <PlusCircleIcon className="size-5.5" />
    </ButtonPrimitive>
  )
}

export { ChatBoxAddContext, ChatBoxChip, ChatBoxContextBar, ChatBoxContextGroup }
