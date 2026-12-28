"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"

import { cn } from "@/lib/utils"
import type { Dictate } from "@/lib/mystic-dictation"
import {
  fits,
  saysNo,
  sizes,
  useDragging,
  type RejectReason,
} from "@/lib/mystic-files"
import { useLanguage } from "@/lib/mystic-language"
import { prefersReducedMotion, shake, springTo } from "@/lib/mystic-motion"
import { Button } from "@/components/mystic/button"
import { FieldControl, FieldMessage } from "@/components/mystic/field"
import {
  ArrowUpIcon,
  AttachIcon,
  CloseIcon,
  FileIcon,
  PlusIcon,
} from "@/components/mystic/icons"
import { useMac } from "@/components/mystic/kbd"
import { DictateMark } from "@/components/mystic/marks"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from "@/components/mystic/menu"
import { StatusIcon } from "@/components/mystic/status-icon"
import { comeIn, Sizer } from "@/components/mystic/textarea"

type PromptProps = {
  /** Names the field for screen readers. It is not shown, the placeholder is. */
  label: string
  placeholder?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Gets the text without the space around it. Then the field is empty again, unless this returns false. */
  onSend: (text: string, files: File[]) => void | boolean
  /** An answer is on its way. The next question can be typed, but not sent. */
  busy?: boolean
  /** Can be sent while busy too, into a MessageQueue. The button only stops while the field is empty. */
  queue?: boolean
  /** Turns the send button into a stop button while busy. Escape does the same. */
  onStop?: () => void
  /** Files can be chosen, dropped and pasted. */
  attach?: boolean
  /** As for a native input: "image/*,.pdf". */
  accept?: string
  /** In bytes, for each file. */
  maxSize?: number
  maxFiles?: number
  files?: File[]
  onFilesChange?: (files: File[]) => void
  /** Rows of a Menu: MenuItem, MenuSub, MenuCheckboxItem. The button for files turns into a plus that opens them. */
  add?: React.ReactNode
  /** Writes down what is said. A microphone appears beside the send button. */
  dictate?: Dictate
  /** One row under the field: where it works, such as the folder and the branch, or which model answers. */
  below?: React.ReactNode
  /** Buttons at the start of the lower row, after the one for files: `size="sm" variant="ghost"`. */
  children?: React.ReactNode
  /** Beside the send button: which model answers, for example. */
  end?: React.ReactNode
  /** Lines it shows before anything is typed. */
  rows?: number
  /** Grows with the text up to here, then scrolls. */
  maxRows?: number
  /** One line under it. Makes its own room. */
  message?: React.ReactNode
  status?: "idle" | "error"
  disabled?: boolean
  autoFocus?: boolean
  id?: string
  ref?: React.Ref<HTMLTextAreaElement>
  /** The language of the sizes. Without it, the one of the page. */
  locale?: string
  sendLabel?: string
  stopLabel?: string
  attachLabel?: string
  addLabel?: string
  dictateLabel?: string
  removeLabel?: (name: string) => string
  /** Says why a file was left out, in your language. */
  rejectText?: (file: File, reason: RejectReason) => string
  /** Applies to the whole field, for example its width. */
  className?: string
}

/** Where a person writes to an assistant. It grows with the question, and what was sent rises out of it. */
function Prompt({
  label,
  placeholder = "Ask anything",
  value,
  defaultValue = "",
  onValueChange,
  onSend,
  busy: answering = false,
  queue = false,
  onStop,
  attach = false,
  accept,
  maxSize,
  maxFiles = Infinity,
  files: givenFiles,
  onFilesChange,
  add,
  dictate,
  below,
  children,
  end,
  rows = 1,
  maxRows = 8,
  message,
  status = "idle",
  disabled = false,
  autoFocus,
  id,
  ref,
  locale: givenLocale,
  sendLabel = "Send",
  stopLabel = "Stop",
  attachLabel = "Add files",
  addLabel = "Add",
  dictateLabel = "Dictate",
  removeLabel = (name) => `Remove ${name}`,
  rejectText = saysNo,
  className,
}: PromptProps) {
  const locale = useLanguage(givenLocale)
  const surface = React.useRef<HTMLDivElement>(null)
  const field = React.useRef<HTMLTextAreaElement>(null)
  const waits = React.useRef<Animation>(null)
  const chooser = React.useRef<HTMLInputElement>(null)
  const [inner, setInner] = React.useState(defaultValue)
  const [ownFiles, setOwnFiles] = React.useState<File[]>([])
  const [refused, setRefused] = React.useState<string | null>(null)
  const [hears, setHears] = React.useState(false)
  const mac = useMac()
  const [sent, setSent] = React.useState({ count: 0, text: "", top: 0 })
  const text = value ?? inner
  /** What the person has written here. Any other text was put in from outside. */
  const typed = React.useRef(text)
  const files = givenFiles ?? ownFiles
  const empty = !text.trim() && files.length === 0
  // What has been typed goes into the queue, so there is an arrow again
  const busy = answering && (!queue || empty)
  const stops = busy && onStop !== undefined

  const write = (next: string) => {
    typed.current = next
    setInner(next)
    onValueChange?.(next)
  }
  React.useLayoutEffect(() => {
    const before = typed.current
    typed.current = text
    // Words that are added to the end, as when someone dictates, only stand there
    if (!field.current || !text || text === before) return
    if (before && text.startsWith(before)) return
    setSent((last) => (last.count ? { ...last, text: "" } : last))
    comeIn(field.current)
  }, [text])
  const keep = (next: File[]) => {
    setOwnFiles(next)
    onFilesChange?.(next)
  }
  const take = (incoming: File[]) => {
    const room = maxFiles - files.length
    const { good, refused } = fits(incoming, { accept, maxSize, room })
    setRefused(refused && rejectText(refused.file, refused.reason))
    if (refused && surface.current && !prefersReducedMotion())
      shake(surface.current)
    if (good.length) keep([...files, ...good])
    field.current?.focus({ preventScroll: true })
  }

  // What is heard is added to what already stands there
  const start = React.useRef("")
  const hear = React.useEffectEvent((heard: string) =>
    write([start.current, heard].filter(Boolean).join(" "))
  )
  const quiet = React.useEffectEvent((problem?: string) => {
    setHears(false)
    if (problem) setRefused(problem)
  })
  const listen = React.useEffectEvent((...then: Parameters<Dictate>) => {
    start.current = text.trim()
    return dictate?.(...then)
  })
  React.useEffect(() => {
    if (!hears) return
    let gone = false
    const stop = listen(
      (heard) => {
        if (!gone) hear(heard)
      },
      (problem) => {
        if (!gone) quiet(problem)
      }
    )
    return () => {
      gone = true
      stop?.()
    }
  }, [hears])

  const { near } = useDragging(surface, disabled || !attach, take)

  const send = () => {
    if (busy || disabled || empty) return
    if (onSend(text.trim(), files) === false) return
    setSent({
      count: sent.count + 1,
      text,
      top: field.current?.scrollTop ?? 0,
    })
    setRefused(null)
    setHears(false)
    write("")
    // The placeholder waits until the question has left
    if (text && !prefersReducedMotion())
      waits.current =
        field.current?.animate(
          { opacity: [0, 0, 1], offset: [0, 0.66, 1] },
          { duration: 480, easing: "ease-out" }
        ) ?? null
    if (files.length) keep([])
    // On touch the keyboard would come back up, over the answer
    if (!matchMedia("(pointer: coarse)").matches) field.current?.focus()
  }

  return (
    <Field.Root
      data-slot="prompt"
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
      >
        <FieldControl
          ref={surface}
          data-slot="prompt-control"
          data-near={near ? "" : undefined}
          status={status}
          disabled={disabled}
          className="block h-auto cursor-text overflow-clip data-near:[--field:var(--mystic-well-near)]"
          onFocusCapture={(event) => {
            // The ring of a button in it is enough. A second one around the field would only confuse
            if (!(event.target instanceof HTMLTextAreaElement))
              event.currentTarget.dataset.pointer = ""
          }}
          onClick={(event) => {
            // The space around the words belongs to them. A window that a button in here opened does not
            const { target, currentTarget } = event
            if (
              target instanceof Element &&
              currentTarget.contains(target) &&
              !target.closest("button, a, input")
            )
              field.current?.focus()
          }}
        >
          <Files
            files={files}
            locale={locale}
            disabled={disabled}
            removeLabel={removeLabel}
            onRemove={(file) => {
              setRefused(null)
              keep(files.filter((other) => other !== file))
            }}
            onEmpty={() => field.current?.focus({ preventScroll: true })}
          />
          <div className="relative overflow-clip">
            <Sizer
              text={text}
              rows={rows}
              maxRows={maxRows}
              around="24px + var(--mystic-half)"
              className="group-data-status/field:pe-4"
            >
              <Field.Control
                id={id}
                aria-label={label}
                value={text}
                render={
                  <textarea
                    ref={(node) => {
                      field.current = node
                      if (typeof ref === "function") return ref(node)
                      if (ref) ref.current = node
                    }}
                    rows={rows}
                    placeholder={placeholder}
                    autoFocus={autoFocus}
                    enterKeyHint="enter"
                    onChange={(event) => {
                      // Whoever writes on at once sees it at once
                      waits.current?.cancel()
                      // Whoever types has gone over from speaking to writing
                      setHears(false)
                      if (sent.text) setSent({ ...sent, text: "" })
                      write(event.target.value)
                    }}
                    onPaste={(event) => {
                      const pasted = [...event.clipboardData.files]
                      if (!attach || !pasted.length) return
                      event.preventDefault()
                      take(pasted)
                    }}
                    onKeyDown={(event) => {
                      // Enter also picks a word while Japanese or Chinese is typed
                      if (
                        event.nativeEvent.isComposing ||
                        event.keyCode === 229
                      )
                        return
                      if (event.key === "Escape" && answering && onStop) {
                        event.preventDefault()
                        onStop()
                      }
                      if (
                        attach &&
                        event.key.toLowerCase() === "u" &&
                        (mac ? event.metaKey : event.ctrlKey) &&
                        !event.shiftKey &&
                        !event.altKey
                      ) {
                        event.preventDefault()
                        chooser.current?.click()
                      }
                      if (event.key !== "Enter" || event.shiftKey) return
                      // A keyboard on the screen has no other key for a new line
                      if (matchMedia("(pointer: coarse)").matches) return
                      event.preventDefault()
                      send()
                    }}
                  />
                }
                className="absolute inset-0 block size-full resize-none scroll-pt-(--mystic-pad) scroll-pb-2 bg-transparent px-(--mystic-pad) pt-(--mystic-pad) pb-2 text-inherit caret-mystic-ink outline-none [mask-image:linear-gradient(transparent_6px,#000_16px,#000_calc(100%-8px),transparent)] [scrollbar-color:var(--mystic-highlight)_transparent] [scrollbar-width:thin] placeholder:text-mystic-mute disabled:cursor-not-allowed"
              />
            </Sizer>
            {sent.count ? (
              <div
                key={sent.count}
                aria-hidden="true"
                style={{ marginTop: -sent.top }}
                className="mystic-sent pointer-events-none absolute inset-x-0 top-0 px-(--mystic-pad) pt-(--mystic-pad) text-sm/5 break-words whitespace-pre-wrap pointer-coarse:text-base/6"
              >
                {sent.text}
              </div>
            ) : null}
          </div>
          <div className="flex items-end gap-1 p-2 pt-0">
            {add ? (
              <Menu>
                <MenuTrigger
                  disabled={disabled}
                  render={
                    <Button
                      data-inner=""
                      size="sm"
                      variant="ghost"
                      // The plus leans over into a cross while the menu is open
                      icon={
                        <PlusIcon className="transition-[rotate] duration-(--mystic-duration) ease-mystic in-data-popup-open:rotate-45 motion-reduce:transition-none" />
                      }
                      aria-label={addLabel}
                    />
                  }
                />
                <MenuContent side="top" className="min-w-60">
                  {attach ? (
                    <MenuItem
                      icon={<AttachIcon />}
                      shortcut={mac ? "⌘U" : "Ctrl U"}
                      onClick={() => chooser.current?.click()}
                    >
                      {attachLabel}
                    </MenuItem>
                  ) : null}
                  {add}
                </MenuContent>
              </Menu>
            ) : null}
            {attach ? (
              <>
                {add ? null : (
                  <Button
                    data-inner=""
                    size="sm"
                    variant="ghost"
                    disabled={disabled}
                    icon={<AttachIcon />}
                    aria-label={attachLabel}
                    onClick={() => chooser.current?.click()}
                  />
                )}
                <input
                  ref={chooser}
                  type="file"
                  hidden
                  multiple={maxFiles > 1}
                  accept={accept}
                  onChange={(event) => {
                    take([...(event.target.files ?? [])])
                    // The same file can be chosen again
                    event.target.value = ""
                  }}
                />
              </>
            ) : null}
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
              {children}
            </div>
            {end}
            {dictate ? (
              <Button
                data-inner=""
                size="sm"
                variant="ghost"
                disabled={disabled}
                icon={<DictateMark hears={hears} />}
                aria-label={dictateLabel}
                aria-pressed={hears}
                className="aria-pressed:bg-(--mystic-picked)"
                onClick={() => {
                  setRefused(null)
                  setHears(!hears)
                }}
              />
            ) : null}
            <Button
              data-inner=""
              size="sm"
              type={stops ? "button" : "submit"}
              className="ms-1"
              disabled={disabled || (busy ? !stops : empty)}
              aria-label={stops ? stopLabel : sendLabel}
              icon={<SendFace busy={busy} stops={stops} />}
              onClick={stops ? onStop : undefined}
            />
          </div>
        </FieldControl>
      </form>
      <FieldMessage status={refused ? "error" : status}>
        {refused ?? message}
      </FieldMessage>
      {below ? (
        <div className="flex min-w-0 items-center gap-1 px-1 pt-1">{below}</div>
      ) : null}
    </Field.Root>
  )
}

/** The arrow leaves upward with the question, and a ring turns around the square that stops the answer. */
function SendFace({ busy, stops }: { busy: boolean; stops: boolean }) {
  const part =
    "absolute inset-0 grid place-items-center transition-[translate,scale,opacity] [transition-duration:var(--mystic-duration),var(--mystic-duration),.16s] ease-mystic motion-reduce:transition-none"
  return (
    <span className="relative block size-4.5">
      <span className={cn(part, busy && "-translate-y-4 opacity-0")}>
        <ArrowUpIcon />
      </span>
      <span
        className={cn(
          part,
          !busy && "scale-50 opacity-0 **:[animation-play-state:paused]!"
        )}
      >
        <StatusIcon status="loading" />
        <span
          className={cn(
            "absolute size-1.75 rounded-[2px] bg-current transition-[scale] duration-(--mystic-duration) ease-mystic motion-reduce:transition-none",
            !stops && "scale-0"
          )}
        />
      </span>
    </span>
  )
}

const ids = new WeakMap<File, number>()
let lastId = 0

/** The same file is the same one for as long as it is there, also when there are two of one name. */
function idOf(file: File) {
  const known = ids.get(file)
  if (known) return known
  ids.set(file, ++lastId)
  return lastId
}

/** The files above the text. The field makes room for them on the spring. */
function Files({
  files,
  locale,
  disabled,
  removeLabel,
  onRemove,
  onEmpty,
}: {
  files: File[]
  locale: string | undefined
  disabled: boolean
  removeLabel: (name: string) => string
  onRemove: (file: File) => void
  /** The last one has gone, and the keyboard was on it. */
  onEmpty: () => void
}) {
  const list = React.useRef<HTMLUListElement>(null)
  const [height, setHeight] = React.useState(0)
  // The last ones stay until the room for them has closed
  const [shown, setShown] = React.useState(files)
  if (files.length && files !== shown) setShown(files)
  const open = files.length > 0

  React.useLayoutEffect(() => {
    const element = list.current
    if (!element) return
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // The others move over to where one has gone
  const places = React.useRef(new Map<string, { x: number; y: number }>())
  React.useLayoutEffect(() => {
    const before = places.current
    const now = new Map<string, { x: number; y: number }>()
    for (const item of list.current?.children ?? []) {
      if (!(item instanceof HTMLElement)) continue
      const id = item.dataset.file!
      const at = { x: item.offsetLeft, y: item.offsetTop }
      now.set(id, at)
      if (prefersReducedMotion()) continue
      const was = before.get(id)
      if (!was) springTo(item, { scale: [0.7, 1], opacity: [0, 1] })
      else if (was.x !== at.x || was.y !== at.y)
        springTo(item, {
          translate: [`${was.x - at.x}px ${was.y - at.y}px`, "0 0"],
        })
    }
    places.current = open ? now : new Map()
  }, [shown, open])

  return (
    <div
      inert={!open}
      style={{ height: open ? height : 0 }}
      className={cn(
        "overflow-clip [transition:height_var(--mystic-duration-fast)_var(--mystic-ease),opacity_.2s_ease] motion-reduce:transition-none",
        !open && "opacity-0"
      )}
    >
      <ul ref={list} className="flex flex-wrap gap-2 px-2 pt-2 empty:hidden">
        {shown.map((file) => {
          // What kind of file it is stays in view, however long the name
          const at = file.name.lastIndexOf(".")
          const dot =
            at > 0 && file.name.length - at <= 6 ? at : file.name.length
          return (
            <li
              key={idOf(file)}
              data-file={idOf(file)}
              className="mystic-knob flex h-(--mystic-height-button) w-48 items-center gap-2 rounded-(--mystic-radius-small) p-1"
            >
              <Picture file={file} />
              <span className="min-w-0 flex-1 text-xs/4">
                <span className="flex font-medium">
                  <span className="truncate">{file.name.slice(0, dot)}</span>
                  <span className="shrink-0">{file.name.slice(dot)}</span>
                </span>
                <span className="block text-mystic-mute tabular-nums">
                  {sizes(file.size, locale)}
                </span>
              </span>
              <Button
                data-inner=""
                size="sm"
                variant="ghost"
                data-remove=""
                disabled={disabled}
                icon={<CloseIcon className="size-4" />}
                aria-label={removeLabel(file.name)}
                onClick={(event) => {
                  const item = event.currentTarget.closest("li")!
                  const next =
                    item.nextElementSibling ?? item.previousElementSibling
                  const button =
                    next?.querySelector<HTMLElement>("[data-remove]")
                  onRemove(file)
                  if (button) button.focus({ preventScroll: true })
                  else onEmpty()
                }}
              />
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** An image shows itself, anything else a sheet of paper. */
function Picture({ file }: { file: File }) {
  const picture = React.useRef<HTMLSpanElement>(null)

  React.useEffect(() => {
    const element = picture.current
    if (!element || !file.type.startsWith("image/")) return
    const address = URL.createObjectURL(file)
    element.style.backgroundImage = `url("${address}")`
    return () => {
      element.style.backgroundImage = ""
      URL.revokeObjectURL(address)
    }
  }, [file])

  return (
    <span
      aria-hidden="true"
      className="relative grid size-(--mystic-height-small) shrink-0 place-items-center overflow-clip rounded-lg bg-(--mystic-picked) text-mystic-mute"
    >
      <FileIcon />
      <span ref={picture} className="absolute inset-0 bg-cover bg-center" />
    </span>
  )
}

export { Prompt, type PromptProps }
