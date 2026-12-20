"use client"

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { Toolbar } from "@base-ui/react/toolbar"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import * as React from "react"

import { CloseIcon, FileIcon, SendIcon, StopIcon } from "@/components/icons"
import { DotLoader } from "@/components/ui/dot-loader"
import { Kbd } from "@/components/ui/kbd"
import { useAutosize } from "@/hooks/use-autosize"
import { enter, exit, resize } from "@/lib/motion"
import { cn } from "@/lib/utils"

/** Mirrors the AI SDK `useChat` status, so `status={chat.status}` just works. */
export type ChatBoxStatus = "ready" | "submitted" | "streaming" | "error"

export type ChatBoxMessage = { text: string; files: File[] }

export type ChatBoxVariantLink = {
  variants: { value: string; label: string; latency?: string; cost?: string; budget?: number }[]
  variant?: string
  select: (variant: string) => void
}

type ChatBoxContextValue = {
  value: string
  setValue: (value: string) => void
  files: File[]
  addFiles: (files: File[]) => void
  removeFile: (file: File) => void
  status: ChatBoxStatus
  disabled: boolean
  canSubmit: boolean
  submit: () => void
  stop: () => void
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
  variantLink: ChatBoxVariantLink | null
  setVariantLink: (link: ChatBoxVariantLink | null) => void
  /** True while an effort slider is showing the variants. */
  variantSliderMounted: boolean
  setVariantSliderMounted: (mounted: boolean) => void
  /** Adds a ⌘/Ctrl shortcut that works while focus is inside the chat box; returns its removal. */
  registerShortcut: (key: string, run: () => void) => () => void
}

const ChatBoxContext = React.createContext<ChatBoxContextValue | null>(null)

export function useChatBox() {
  const context = React.useContext(ChatBoxContext)
  if (!context) throw new Error("ChatBox parts must be rendered inside <ChatBox>.")
  return context
}

const isApple = () => /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent)
const subscribeNever = () => () => {}

/** Runs `run` on ⌘/Ctrl + `key` while focus is inside the chat box. Leave `key` out for none. */
export function useChatBoxShortcut(key: string | undefined, run: () => void) {
  const { registerShortcut } = useChatBox()
  const latest = React.useRef(run)
  latest.current = run
  React.useEffect(() => {
    if (!key) return
    return registerShortcut(key, () => latest.current())
  }, [key, registerShortcut])
}

/** The key for a chat box shortcut, as a tooltip shows it: ⌘/ on a Mac, Ctrl+/ elsewhere. */
function ChatBoxShortcut({ keys, className }: { keys: string; className?: string }) {
  const apple = React.useSyncExternalStore(subscribeNever, isApple, () => true)
  const key = keys.length === 1 ? keys.toUpperCase() : keys
  return (
    <Kbd data-slot="chat-box-shortcut" className={className}>
      {apple ? `\u2318${key}` : `Ctrl+${key}`}
    </Kbd>
  )
}

type ChatBoxProps = Omit<React.ComponentProps<"form">, "onSubmit"> & {
  /** Called with the trimmed text and attached files. The input clears afterwards. */
  onSubmit?: (message: ChatBoxMessage) => void
  /** Called when the user presses stop or Escape while a reply streams. */
  onStop?: () => void
  status?: ChatBoxStatus
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
}

function ChatBox({
  className,
  children,
  onSubmit,
  onStop,
  status = "ready",
  value: valueProp,
  defaultValue = "",
  onValueChange,
  disabled = false,
  onKeyDown,
  ...props
}: ChatBoxProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const value = valueProp ?? uncontrolled
  const [files, setFiles] = React.useState<File[]>([])
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const [variantLink, setVariantLink] = React.useState<ChatBoxVariantLink | null>(null)
  const [variantSliderMounted, setVariantSliderMounted] = React.useState(false)
  const shortcuts = React.useRef(new Map<string, () => void>())
  const registerShortcut = React.useCallback((key: string, run: () => void) => {
    const name = key.toLowerCase()
    shortcuts.current.set(name, run)
    return () => {
      if (shortcuts.current.get(name) === run) shortcuts.current.delete(name)
    }
  }, [])

  const setValue = React.useCallback(
    (next: string) => {
      if (valueProp === undefined) setUncontrolled(next)
      onValueChange?.(next)
    },
    [valueProp, onValueChange]
  )

  const busy = status === "submitted" || status === "streaming"
  const canSubmit = !disabled && !busy && (value.trim().length > 0 || files.length > 0)

  const submit = React.useCallback(() => {
    if (!canSubmit) return
    onSubmit?.({ text: value.trim(), files })
    setValue("")
    setFiles([])
    textareaRef.current?.focus()
  }, [canSubmit, onSubmit, value, files, setValue])

  const stop = React.useCallback(() => {
    if (status === "streaming" || status === "submitted") onStop?.()
  }, [status, onStop])

  const context = React.useMemo<ChatBoxContextValue>(
    () => ({
      value,
      setValue,
      files,
      addFiles: (next) => setFiles((prev) => [...prev, ...next]),
      removeFile: (file) => setFiles((prev) => prev.filter((f) => f !== file)),
      status,
      disabled,
      canSubmit,
      submit,
      stop,
      textareaRef,
      variantLink,
      setVariantLink,
      variantSliderMounted,
      setVariantSliderMounted,
      registerShortcut,
    }),
    [
      value,
      setValue,
      files,
      status,
      disabled,
      canSubmit,
      submit,
      stop,
      variantLink,
      variantSliderMounted,
      registerShortcut,
    ]
  )

  return (
    <ChatBoxContext.Provider value={context}>
      <form
        data-slot="chat-box"
        data-status={status}
        data-disabled={disabled || undefined}
        className={cn(
          // A container, so the parts fit the box's own width, not the screen's.
          "@container/chat-box flex w-full max-w-[720px] flex-col items-center font-sans",
          // The theme's build: no tray in Compact, a tray in Soft, one outlined shell in Layered.
          "rounded-[calc(var(--chat-panel-radius)+var(--chat-tray-pad))] bg-(--chat-tray) p-(--chat-tray-pad) shadow-(--chat-tray-edge) [overflow:var(--chat-tray-clip)]",
          className
        )}
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || disabled) return
          if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return
          const run = shortcuts.current.get(event.key.toLowerCase())
          if (!run) return
          event.preventDefault()
          run()
        }}
        {...props}
      >
        {children}
      </form>
    </ChatBoxContext.Provider>
  )
}

function ChatBoxPanel({ className, ...props }: React.ComponentProps<"div">) {
  const { textareaRef, disabled } = useChatBox()
  return (
    <div
      data-slot="chat-box-panel"
      className={cn(
        "relative z-10 flex min-h-42 w-full cursor-text flex-col justify-between gap-3 bg-surface p-3 text-fg",
        "rounded-t-(--chat-panel-radius) rounded-b-(--chat-panel-end-radius) shadow-(--chat-panel-shadow)",
        disabled && "pointer-events-none opacity-40",
        className
      )}
      onPointerDown={(event) => {
        // Clicking empty panel space focuses the input, like a real text field.
        if (event.target === event.currentTarget) {
          event.preventDefault()
          textareaRef.current?.focus()
        }
      }}
      {...props}
    />
  )
}

type ChatBoxInputProps = Omit<React.ComponentProps<"textarea">, "value" | "defaultValue"> & {
  /** Maximum height in px before the input scrolls. */
  maxHeight?: number
}

function ChatBoxInput({
  className,
  maxHeight = 320,
  onKeyDown,
  placeholder = "Describe your changes here…",
  ...props
}: ChatBoxInputProps) {
  const { value, setValue, submit, stop, status, disabled, textareaRef } = useChatBox()
  useAutosize(textareaRef, value, { maxHeight })

  return (
    <textarea
      ref={textareaRef}
      data-slot="chat-box-input"
      rows={1}
      value={value}
      disabled={disabled}
      placeholder={placeholder}
      aria-label={props["aria-label"] ?? "Message"}
      onChange={(event) => setValue(event.target.value)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        // IME composition (Japanese, Chinese, Korean) uses Enter to confirm a word.
        if (event.nativeEvent.isComposing || event.keyCode === 229) return
        if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault()
          submit()
        }
        if (event.key === "Escape" && (status === "streaming" || status === "submitted")) {
          event.preventDefault()
          stop()
        }
      }}
      className={cn(
        "w-full resize-none bg-transparent text-prompt text-fg outline-none",
        "placeholder:text-fg-subtle",
        // Touch devices get 16px+ text so iOS does not zoom on focus.
        "pointer-coarse:text-[length:max(16px,var(--text-prompt))]",
        className
      )}
      {...props}
    />
  )
}

function ChatBoxToolbar({ className, ...props }: Toolbar.Root.Props) {
  return (
    <Toolbar.Root
      data-slot="chat-box-toolbar"
      aria-label="Message options"
      className={cn("flex w-full items-end justify-between gap-3", className)}
      {...props}
    />
  )
}

function ChatBoxToolbarGroup({ className, ...props }: Toolbar.Group.Props) {
  return (
    <Toolbar.Group
      data-slot="chat-box-toolbar-group"
      className={cn(
        "flex shrink-0 items-end gap-2 last:ms-auto",
        "not-last:min-w-0 not-last:shrink not-last:overflow-x-auto not-last:no-scrollbar",
        // Room for focus rings, which the scroll box would otherwise clip.
        "not-last:-m-1 not-last:p-1",
        "@max-2xl/chat-box:not-last:pe-6 @max-2xl/chat-box:not-last:[mask-image:linear-gradient(to_left,transparent,black_24px)]",
        className
      )}
      {...props}
    />
  )
}

type ChatBoxAttachProps = Toolbar.Button.Props & {
  accept?: string
  multiple?: boolean
  /** Key that opens the file picker with ⌘/Ctrl, e.g. "u". */
  shortcut?: string
}

function ChatBoxAttach({
  className,
  children,
  accept,
  multiple = true,
  shortcut,
  onClick,
  ...props
}: ChatBoxAttachProps) {
  const { addFiles, disabled } = useChatBox()
  const inputRef = React.useRef<HTMLInputElement>(null)
  useChatBoxShortcut(shortcut, () => inputRef.current?.click())

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        onChange={(event) => {
          addFiles(Array.from(event.target.files ?? []))
          event.target.value = ""
        }}
      />
      <Toolbar.Button
        data-slot="chat-box-attach"
        disabled={disabled}
        // A wrapping trigger (a tooltip, say) passes its own onClick; run it, then open the picker.
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) inputRef.current?.click()
        }}
        className={cn(
          "inline-flex h-control-md shrink-0 items-center gap-1 rounded-control bg-surface p-1 pe-2 text-small text-fg shadow-elevation-sm outline-none select-none [&>svg]:size-4",
          // In a narrow box only the icon shows; the label stays as the accessible name.
          "@max-lg/chat-box:w-control-md @max-lg/chat-box:justify-center @max-lg/chat-box:p-0 @max-lg/chat-box:text-[0px]",
          "transition-[box-shadow,background-color] duration-150 ease-out",
          "hover:bg-panel focus-visible:ring-2 focus-visible:ring-focus",
          className
        )}
        {...props}
      >
        {children}
      </Toolbar.Button>
    </>
  )
}

function ChatBoxAttachments({ className, ...props }: React.ComponentProps<"div">) {
  const { files, removeFile } = useChatBox()
  const reduceMotion = useReducedMotion()

  return (
    <AnimatePresence initial={false}>
      {files.length > 0 && (
        <motion.div
          data-slot="chat-box-attachments"
          initial={reduceMotion ? false : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
          transition={reduceMotion ? { duration: 0.2 } : resize}
          className="w-full overflow-hidden"
        >
          <div className={cn("flex flex-wrap gap-2", className)} {...props}>
            <AnimatePresence initial={false}>
              {files.map((file) => (
                <motion.div
                  key={`${file.name}-${file.lastModified}-${file.size}`}
                  layout={!reduceMotion}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95, transition: exit }}
                  // The chip fades and scales on its own; the row reflows with the resize.
                  transition={{ ...enter, layout: resize }}
                  data-slot="chat-box-attachment"
                  className="flex h-control-md items-center gap-1 rounded-control bg-surface-sunken ps-2 pe-[3px]"
                >
                  <FileIcon className="size-3.5 text-fg-muted" />
                  <span className="max-w-40 truncate text-small text-fg">{file.name}</span>
                  <ButtonPrimitive
                    aria-label={`Remove ${file.name}`}
                    onClick={() => removeFile(file)}
                    className="grid size-5 place-items-center rounded-[calc(var(--radius-control)-4px)] text-fg-subtle outline-none hover:bg-surface hover:text-fg focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <CloseIcon className="size-3.5" />
                  </ButtonPrimitive>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function ChatBoxSubmit({ className, onClick, ...props }: Omit<Toolbar.Button.Props, "children">) {
  const { status, canSubmit, stop } = useChatBox()
  const reduceMotion = useReducedMotion()
  const mode = status === "streaming" ? "stop" : status === "submitted" ? "submitted" : "send"
  const label =
    mode === "stop" ? "Stop generating" : mode === "submitted" ? "Sending" : "Send message"

  const swap = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, scale: 0.95, filter: "blur(4px)" },
        animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
        exit: { opacity: 0, scale: 0.95, filter: "blur(4px)" },
      }

  return (
    <Toolbar.Button
      data-slot="chat-box-submit"
      data-mode={mode}
      type={mode === "stop" ? "button" : "submit"}
      aria-label={label}
      disabled={mode === "send" && !canSubmit}
      focusableWhenDisabled
      // Chained, not replaced, so a wrapping Tooltip or Menu trigger keeps stop working.
      onClick={(event) => {
        onClick?.(event)
        if (mode === "stop" && !event.defaultPrevented) stop()
      }}
      className={cn(
        "relative grid size-control-lg shrink-0 place-items-center overflow-hidden rounded-full outline-none select-none",
        "transition-[background-color,opacity,scale,box-shadow] duration-150 ease-out",
        "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 focus-visible:ring-offset-surface",
        "active:scale-[0.97] motion-reduce:active:scale-100",
        "data-[mode=send]:bg-brand data-[mode=send]:text-brand-fg data-[mode=send]:hover:bg-brand-strong",
        "data-[mode=submitted]:bg-brand data-[mode=submitted]:text-brand-fg",
        "data-[mode=stop]:bg-fg data-[mode=stop]:text-canvas",
        "data-disabled:cursor-not-allowed data-disabled:opacity-40",
        className
      )}
      {...props}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={mode}
          {...swap}
          // The new icon comes in at the usual pace; the old one leaves quicker.
          transition={enter}
          exit={{ ...swap.exit, transition: exit }}
          className="col-start-1 row-start-1 grid place-items-center"
        >
          {mode === "send" && <SendIcon />}
          {mode === "stop" && <StopIcon className="size-4.5" />}
          {mode === "submitted" && (
            <DotLoader
              label="Sending"
              className="size-4 [--dot-tile:rgb(255_255_255/0.22)] [--loader-lit:#fff] [--loader-rest:rgb(255_255_255/0.5)]"
            />
          )}
        </motion.span>
      </AnimatePresence>
    </Toolbar.Button>
  )
}

export {
  ChatBox,
  ChatBoxAttach,
  ChatBoxAttachments,
  ChatBoxInput,
  ChatBoxPanel,
  ChatBoxShortcut,
  ChatBoxSubmit,
  ChatBoxToolbar,
  ChatBoxToolbarGroup,
  type ChatBoxProps,
}
