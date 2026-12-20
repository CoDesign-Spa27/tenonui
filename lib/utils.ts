import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// Teach tailwind-merge the Interfaces scales. Without this it reads
// `text-body` as a colour and drops it whenever a `text-fg` follows.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["micro", "caption", "small", "body", "prompt", "title", "display"],
      radius: ["inner", "control", "panel-sm", "panel"],
      spacing: ["control-sm", "control-md", "control-lg", "bar"],
      shadow: ["overlay", "modal"],
      ease: ["spring"],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
