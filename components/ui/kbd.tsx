import { cn } from "@/lib/utils"

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        // Tinted from the text colour, so it reads on a tooltip and on a panel alike.
        "inline-flex h-4 min-w-4 items-center justify-center rounded-[4px] bg-current/14 px-1 font-sans text-micro",
        className
      )}
      {...props}
    />
  )
}

export { Kbd }
