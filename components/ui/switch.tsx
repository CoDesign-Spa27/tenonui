"use client"

import { Switch as SwitchPrimitive } from "@base-ui/react/switch"

import { cn } from "@/lib/utils"

function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "group/switch relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-control bg-fg-muted p-0.5 shadow-[inset_0_1px_3px_rgb(0_0_0/0.24)] outline-none",
        "transition-colors duration-150 ease-(--ease-out-quint) motion-reduce:transition-none",
        "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 focus-visible:ring-offset-surface-raised",
        "data-checked:bg-brand-strong data-disabled:cursor-not-allowed data-disabled:opacity-40",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="grid size-4 place-items-center rounded-inner bg-white text-zinc-800 shadow-[0_1px_3px_rgb(0_0_0/0.3)] data-checked:translate-x-full motion-safe:transition-transform duration-150 ease-(--ease-out-quint) motion-safe:group-active/switch:scale-x-110"
      >
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="currentColor"
          className="translate-y-px -rotate-14 group-data-checked/switch:translate-y-0 group-data-checked/switch:rotate-0 motion-safe:transition-transform duration-150 ease-(--ease-out-quint)"
        >
          {[5.5, 10.5].map((cx) => (
            <ellipse
              key={cx}
              cx={cx}
              cy="7.5"
              rx="1.6"
              ry="0.75"
              className="group-data-checked/switch:[rx:1.1px] group-data-checked/switch:[ry:2.3px] motion-safe:transition-[rx,ry] duration-150 ease-(--ease-out-quint)"
            />
          ))}
        </svg>
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  )
}

export { Switch }
