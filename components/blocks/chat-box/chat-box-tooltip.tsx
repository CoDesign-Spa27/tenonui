"use client"

import * as React from "react"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

import { ChatBoxShortcut } from "./chat-box"

export function WithTooltip({
  content,
  shortcut,
  children,
}: {
  content?: React.ReactNode
  shortcut?: string
  children: React.ReactElement
}) {
  if (content == null || content === false) return children
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent>
        {content}
        {shortcut && <ChatBoxShortcut keys={shortcut} />}
      </TooltipContent>
    </Tooltip>
  )
}
