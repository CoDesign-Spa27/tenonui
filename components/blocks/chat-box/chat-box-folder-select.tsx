"use client"

import * as React from "react"

import { FolderOpenIcon, FolderPlusIcon } from "@/components/icons"
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu"

import { WithTooltip } from "./chat-box-tooltip"
import { useChatBox } from "./chat-box"
import { ChatBoxChip } from "./chat-box-context-bar"

export type ChatBoxFolder = {
  value: string
  label: string
  /** Shown under the name, e.g. "~/code/supabase". */
  path?: string
}

type ChatBoxFolderSelectProps = {
  /** Recent folders, newest first. */
  folders?: ChatBoxFolder[]
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string, folder: ChatBoxFolder) => void
  /** Opens a folder dialog; resolve null when cancelled. Defaults to the browser's. */
  onChooseFolder?: () => Promise<ChatBoxFolder | null>
  /** Chip text when no folder is chosen. */
  placeholder?: string
  /** Heading above the recent folders. */
  label?: string
  "aria-label"?: string
  /** Shown on hover and keyboard focus, e.g. "Choose a model". Leave out for none. */
  tooltip?: React.ReactNode
  className?: string
}

type DirectoryPicker = (options?: { mode?: "read" | "readwrite" }) => Promise<{ name: string }>

/** The browser's folder dialog: File System Access where supported, a directory input elsewhere. */
async function chooseFolderInBrowser(): Promise<ChatBoxFolder | null> {
  const showDirectoryPicker = (window as Window & { showDirectoryPicker?: DirectoryPicker })
    .showDirectoryPicker
  if (showDirectoryPicker) {
    try {
      const handle = await showDirectoryPicker({ mode: "read" })
      return { value: handle.name, label: handle.name }
    } catch (error) {
      if ((error as DOMException).name === "AbortError") return null
      // Blocked (e.g. in a cross-origin frame): fall back to the input.
    }
  }
  return new Promise((resolve) => {
    const input = document.createElement("input")
    input.type = "file"
    input.webkitdirectory = true
    input.addEventListener(
      "change",
      () => {
        const name = input.files?.[0]?.webkitRelativePath.split("/")[0]
        resolve(name ? { value: name, label: name } : null)
      },
      { once: true }
    )
    input.addEventListener("cancel", () => resolve(null), { once: true })
    input.click()
  })
}

function ChatBoxFolderSelect({
  folders = [],
  value: valueProp,
  defaultValue,
  onValueChange,
  onChooseFolder = chooseFolderInBrowser,
  placeholder = "Choose folder",
  label = "Recent",
  className,
  "aria-label": ariaLabel = "Project folder",
  tooltip,
}: ChatBoxFolderSelectProps) {
  const { disabled } = useChatBox()
  const [uncontrolled, setUncontrolled] = React.useState(
    () => defaultValue ?? folders[0]?.value ?? null
  )
  // Folders picked from the dialog, kept ahead of the given recents.
  const [picked, setPicked] = React.useState<ChatBoxFolder[]>([])
  const value = valueProp !== undefined ? valueProp : uncontrolled

  const recents = React.useMemo(() => {
    const seen = new Set<string>()
    return [...picked, ...folders].filter((folder) => {
      if (seen.has(folder.value)) return false
      seen.add(folder.value)
      return true
    })
  }, [picked, folders])
  const current = recents.find((folder) => folder.value === value)

  const select = (folder: ChatBoxFolder) => {
    if (valueProp === undefined) setUncontrolled(folder.value)
    onValueChange?.(folder.value, folder)
  }

  const choose = async () => {
    const folder = await onChooseFolder()
    if (!folder) return
    setPicked((list) => [folder, ...list.filter((item) => item.value !== folder.value)])
    select(folder)
  }

  return (
    <Menu>
      <WithTooltip content={tooltip}>
        <MenuTrigger
          render={<ChatBoxChip icon={<FolderOpenIcon />} />}
          disabled={disabled}
          aria-label={ariaLabel}
          data-slot="chat-box-folder-select"
          className={className}
        >
          <span className="max-w-40 truncate">{current?.label ?? placeholder}</span>
        </MenuTrigger>
      </WithTooltip>
      <MenuContent align="end" className="w-60">
        {recents.length > 0 && (
          <>
            <MenuGroup>
              <MenuGroupLabel>{label}</MenuGroupLabel>
              <MenuRadioGroup
                value={value}
                onValueChange={(next) => {
                  const folder = recents.find((item) => item.value === next)
                  if (folder) select(folder)
                }}
              >
                {recents.map((folder) => (
                  <MenuRadioItem key={folder.value} value={folder.value} description={folder.path}>
                    {folder.label}
                  </MenuRadioItem>
                ))}
              </MenuRadioGroup>
            </MenuGroup>
            <MenuSeparator />
          </>
        )}
        <MenuItem onClick={choose}>
          <FolderPlusIcon />
          Choose folder…
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}

export { ChatBoxFolderSelect, chooseFolderInBrowser }
