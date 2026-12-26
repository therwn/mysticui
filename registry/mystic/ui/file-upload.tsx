"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"

import { cn } from "@/lib/utils"
import {
  fits,
  saysNo,
  sizes,
  useDragging,
  type Point,
  type RejectReason,
} from "@/lib/mystic-files"
import { useLanguage } from "@/lib/mystic-language"
import { prefersReducedMotion, shake, springTo } from "@/lib/mystic-motion"
import { Button } from "@/components/mystic/button"
import {
  FieldMessage,
  useFieldState,
  useFormReset,
  type FieldStatus,
} from "@/components/mystic/field"
import {
  ArrowUpIcon,
  CloseIcon,
  FileIcon,
  RetryIcon,
} from "@/components/mystic/icons"
import { Progress } from "@/components/mystic/progress"

type FileUploadStatus = Exclude<FieldStatus, "loading">

type UploadFile = {
  /** What tells it from the others for as long as it is there. */
  id: string
  name: string
  /** In bytes. */
  size?: number
  /** From 0 to 100. null while nobody can tell. Without it, the file is only listed. */
  progress?: number | null
  status?: "idle" | "success" | "error"
  /** What went wrong, for example. */
  message?: React.ReactNode
}

type FileUploadProps = {
  /** What to do here: "Drop your photos, or choose them". */
  label: React.ReactNode
  /** What fits: kinds, size. */
  description?: React.ReactNode
  /** As for a native input: "image/*,.pdf". */
  accept?: string
  /** More than one file. */
  multiple?: boolean
  /** In bytes, for each file. */
  maxSize?: number
  /** With those that are in the list already. */
  maxFiles?: number
  /** The files that you upload, with how far each one is. Leave it out in a form: then the files are kept here. */
  files?: readonly UploadFile[]
  /** New files that fit. Start the upload here, and add them to `files`. */
  onAdd?: (files: File[]) => void
  /** Without `files`: all that are chosen right now. */
  onValueChange?: (files: File[]) => void
  onRemove?: (id: string) => void
  /** Adds a button to every file that has failed. */
  onRetry?: (id: string) => void
  /** Says why a file was left out, in your language. */
  rejectText?: (file: File, reason: RejectReason) => string
  removeLabel?: (name: string) => string
  retryLabel?: (name: string) => string
  /** The language of the sizes. Without it, the one of the page. */
  locale?: string
  /** One line under the files. Makes its own room. */
  message?: React.ReactNode
  status?: FileUploadStatus
  /** Sends the files along with a form. */
  name?: string
  required?: boolean
  disabled?: boolean
  id?: string
  ref?: React.Ref<HTMLInputElement>
  /** Applies to the whole field, for example its width. */
  className?: string
}

function FileUpload({
  label,
  description,
  accept,
  multiple = false,
  maxSize,
  maxFiles,
  files,
  onAdd,
  onValueChange,
  onRemove,
  onRetry,
  rejectText = saysNo,
  removeLabel = (name) => `Remove ${name}`,
  retryLabel = (name) => `Try ${name} again`,
  locale: givenLocale,
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  required,
  disabled = false,
  id,
  ref,
  className,
}: FileUploadProps) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const locale = useLanguage(givenLocale)
  const root = React.useRef<HTMLDivElement>(null)
  const zone = React.useRef<HTMLLabelElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  /** Where the last files have come from, so their rows can start there. */
  const droppedRef = React.useRef<Point | null>(null)

  const [own, setOwn] = React.useState<{ id: string; file: File }[]>([])
  const [refused, setRefused] = React.useState<string | null>(null)
  const { near, over, count } = useDragging(zone, disabled, take)

  const shown: readonly UploadFile[] =
    files ??
    own.map(({ id, file }) => ({ id, name: file.name, size: file.size }))
  const wrong = refused !== null || status === "error"

  /** The input of the form holds the same files as the list, whichever way they came. */
  function keep(next: { id: string; file: File }[]) {
    setOwn(next)
    if (input.current) {
      const data = new DataTransfer()
      next.forEach(({ file }) => data.items.add(file))
      input.current.files = data.files
    }
    onValueChange?.(next.map(({ file }) => file))
  }
  useFormReset(root, () => {
    setRefused(null)
    if (files === undefined) keep([])
  })

  function take(incoming: File[], from: Point | null) {
    const limit = multiple ? (maxFiles ?? Infinity) : 1
    // A single file takes the place of the one before
    const room = limit - (multiple ? shown.length : 0)
    const { good, refused } = fits(incoming, { accept, maxSize, room })
    const words = refused && rejectText(refused.file, refused.reason)
    setRefused(words)
    if (words && zone.current && !prefersReducedMotion()) shake(zone.current)
    if (good.length === 0) {
      if (files === undefined) keep(own)
      return
    }
    droppedRef.current = from ?? middleOf(zone.current)
    if (files === undefined) {
      const added = good.map((file) => ({ id: newId(), file }))
      keep(multiple ? [...own, ...added] : added)
    }
    onAdd?.(good)
  }

  function remove(id: string) {
    setRefused(null)
    if (files === undefined) keep(own.filter((item) => item.id !== id))
    onRemove?.(id)
  }

  return (
    <Field.Root
      ref={root}
      data-slot="file-upload"
      disabled={disabled}
      invalid={wrong}
      className={cn("text-start text-sm/5", className)}
    >
      <label
        ref={zone}
        data-slot="file-upload-zone"
        data-over={over ? "" : undefined}
        data-near={near ? "" : undefined}
        data-status={wrong ? "error" : undefined}
        className={cn(
          "group/zone mystic-well relative grid min-h-[calc(9rem+2*var(--mystic-step))] cursor-pointer content-center justify-items-center gap-3 rounded-(--mystic-radius-control) px-[calc(1.5rem+var(--mystic-half))] py-[calc(1.25rem+var(--mystic-half))] text-center outline-0 outline-(--mystic-ring) transition-[background-color,box-shadow,opacity] duration-280 select-none [-webkit-tap-highlight-color:transparent] has-focus-visible:outline-2 has-disabled:cursor-not-allowed has-disabled:opacity-42 data-near:bg-(--mystic-well-near) forced-colors:border"
        )}
      >
        <Papers count={count} />
        <span className="grid gap-0.5">
          <span className="font-medium text-pretty">{label}</span>
          {description ? (
            <span className="text-[0.8125rem]/5 text-pretty text-mystic-mute">
              {description}
            </span>
          ) : null}
        </span>
        <input
          ref={(node) => {
            input.current = node
            if (typeof ref === "function") return ref(node)
            if (ref) ref.current = node
          }}
          id={id}
          type="file"
          name={files === undefined ? name : undefined}
          required={required && shown.length === 0}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-invalid={wrong || undefined}
          // Covers the zone, so the browser points at it when a file is missing. A drop goes to the zone
          className="pointer-events-none absolute inset-0 size-full opacity-0"
          onChange={(event) => {
            const chosen = [...(event.target.files ?? [])]
            // Closing the window of the system without a choice is not a choice
            if (chosen.length) take(chosen, null)
            else if (files === undefined) keep(own)
            // The same file can be chosen again after it has failed
            if (files !== undefined) event.target.value = ""
          }}
        />
      </label>

      <Files
        files={shown}
        droppedRef={droppedRef}
        locale={locale}
        disabled={disabled}
        onRemove={files === undefined || onRemove ? remove : undefined}
        onRetry={onRetry}
        removeLabel={removeLabel}
        retryLabel={retryLabel}
        onEmpty={() => input.current?.focus({ preventScroll: true })}
      />
      <FieldMessage status={wrong ? "error" : status}>
        {refused ?? message}
      </FieldMessage>
    </Field.Root>
  )
}

/**
 * The sheet of paper in the middle. There are as many as files are held over the page, up to three. They
 * fan out when the files come near, and lean towards the pointer.
 */
function Papers({ count }: { count: number }) {
  return (
    <span
      aria-hidden="true"
      className="relative block h-11 w-9 transition-[translate] duration-(--mystic-duration) ease-mystic [translate:var(--lean-x,0)_var(--lean-y,0)] motion-reduce:transition-none"
    >
      {[-1, 1, 0].map((side) => (
        <span
          key={side}
          style={{ "--side": side } as React.CSSProperties}
          className={cn(
            "mystic-knob absolute inset-0 grid origin-bottom place-items-center rounded-[10px] transition-[translate,rotate,scale] duration-(--mystic-duration) ease-mystic motion-reduce:transition-none",
            side !== 0 && [
              "scale-94 group-hover/zone:translate-x-[calc(var(--side)*.3rem)] group-hover/zone:rotate-[calc(var(--side)*7deg)]",
              (side < 0 ? count > 1 : count > 2) &&
                "group-data-near/zone:translate-x-[calc(var(--side)*.5rem)] group-data-near/zone:rotate-[calc(var(--side)*11deg)] group-data-over/zone:translate-x-[calc(var(--side)*.875rem)] group-data-over/zone:rotate-[calc(var(--side)*17deg)]",
            ],
            side === 0 && "group-data-over/zone:-translate-y-1"
          )}
        >
          {side === 0 ? <ArrowUpIcon /> : null}
        </span>
      ))}
    </span>
  )
}

function Files({
  files,
  droppedRef,
  locale,
  disabled,
  onRemove,
  onRetry,
  removeLabel,
  retryLabel,
  onEmpty,
}: {
  files: readonly UploadFile[]
  droppedRef: React.RefObject<Point | null>
  locale: string | undefined
  disabled: boolean
  onRemove: ((id: string) => void) | undefined
  onRetry: ((id: string) => void) | undefined
  removeLabel: (name: string) => string
  retryLabel: (name: string) => string
  /** The last row has gone, and the keyboard was in it. */
  onEmpty: () => void
}) {
  const list = React.useRef<HTMLUListElement>(null)
  useFlow(list, droppedRef, files.map((file) => file.id).join("\n"))

  function leave(id: string, button: HTMLElement) {
    const row = button.closest("li")!
    const next = row.nextElementSibling ?? row.previousElementSibling
    const go = () => {
      onRemove?.(id)
      const target = next?.querySelector<HTMLElement>("[data-remove]")
      if (target) target.focus({ preventScroll: true })
      else onEmpty()
    }
    if (prefersReducedMotion()) return go()
    const fade = row.animate(
      { opacity: [1, 0], scale: [1, 0.97] },
      { duration: 110, easing: "ease-out", fill: "forwards" }
    )
    fade.onfinish = () => {
      go()
      // Somebody may ask first whether it should really go
      setTimeout(() => fade.cancel(), 60)
    }
  }

  return (
    <ul ref={list} data-slot="file-upload-list" className="grid content-start">
      {files.map((file) => (
        <li
          key={file.id}
          data-file={file.id}
          // 8px between the rows, plus the tray of the zone above where there is one
          className="flex items-center gap-1 pt-2"
        >
          {file.progress === undefined && !file.status ? (
            <Listed file={file} locale={locale} />
          ) : (
            <Progress
              shape="upload"
              className="min-w-0 flex-1"
              label={file.name}
              value={file.progress === undefined ? 0 : file.progress}
              status={file.status}
              message={file.message}
              locale={locale}
              format={
                file.size
                  ? (value) =>
                      sizes((file.size! * value) / 100, locale, file.size)
                  : undefined
              }
            />
          )}
          {onRetry && file.status === "error" ? (
            <Button
              size="sm"
              variant="ghost"
              disabled={disabled}
              aria-label={retryLabel(file.name)}
              onClick={() => onRetry(file.id)}
              icon={<RetryIcon />}
            />
          ) : null}
          {onRemove ? (
            <Button
              data-remove=""
              size="sm"
              variant="ghost"
              disabled={disabled}
              aria-label={removeLabel(file.name)}
              onClick={(event) => leave(file.id, event.currentTarget)}
              icon={<CloseIcon />}
            />
          ) : null}
        </li>
      ))}
    </ul>
  )
}

/** A file that is only listed. It looks like the row of an upload that has not begun, and turns into it in place. */
function Listed({ file, locale }: { file: UploadFile; locale?: string }) {
  return (
    <div
      data-slot="file-upload-listed"
      className="mystic-well flex h-(--mystic-height-control) min-w-0 flex-1 items-center gap-3 rounded-(--mystic-radius-control) p-1 pe-(--mystic-pad) forced-colors:border"
    >
      <span
        data-plate=""
        aria-hidden="true"
        className="mystic-knob grid size-(--mystic-height-button) shrink-0 place-items-center rounded-(--mystic-radius-button) text-mystic-mute"
      >
        <FileIcon />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate">{file.name}</span>
        {file.size !== undefined ? (
          <span className="block text-xs/4 text-mystic-mute tabular-nums">
            {sizes(file.size, locale)}
          </span>
        ) : null}
      </span>
    </div>
  )
}

const newId = () => Math.random().toString(36).slice(2)

function middleOf(element: Element | null): Point | null {
  if (!element) return null
  const box = element.getBoundingClientRect()
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
}

/**
 * A new row starts where its file was let go: the plate flies to its place, and the row comes in around it.
 * The others move over, and whatever lies below the list is taken along on the same spring.
 */
function useFlow(
  list: React.RefObject<HTMLUListElement | null>,
  droppedRef: React.RefObject<Point | null>,
  order: string
) {
  const last = React.useRef<{
    height: number
    places: Map<string, number>
  } | null>(null)

  React.useLayoutEffect(() => {
    const element = list.current
    if (!element) return
    const rows = [...element.children] as HTMLElement[]
    const was = last.current
    const seen = element.getAnimations().length
      ? element.getBoundingClientRect().height
      : was?.height
    element.getAnimations().forEach((animation) => animation.cancel())
    const height = element.offsetHeight
    last.current = {
      height,
      places: new Map(rows.map((row) => [row.dataset.file!, row.offsetTop])),
    }
    const from = droppedRef.current
    droppedRef.current = null
    if (!was || prefersReducedMotion()) return

    if (seen !== undefined && Math.abs(seen - height) > 1) {
      // Rows never lie over what comes below. Upwards nothing is cut, that is where the plates come from
      const below = "inset(-100vmax -100vmax 0 -100vmax)"
      springTo(element, {
        height: [`${seen}px`, `${height}px`],
        clipPath: [below, below],
      })
    }
    let fresh = 0
    rows.forEach((row) => {
      const before = was.places.get(row.dataset.file!)
      if (before !== undefined) {
        const way = before - row.offsetTop
        if (Math.abs(way) > 1)
          springTo(row, { translate: [`0 ${way}px`, "0 0"] })
        return
      }
      const delay = Math.min(fresh++, 6) * 45
      row.animate(
        { opacity: [0, 1] },
        { duration: 140, delay, easing: "ease-out", fill: "backwards" }
      )
      const plate = row.querySelector<HTMLElement>(
        "[data-plate], [data-slot=progress-upload] .mystic-knob"
      )
      if (!from || !plate) return
      const box = plate.getBoundingClientRect()
      springTo(
        plate,
        {
          translate: [
            `${from.x - box.left - 20}px ${from.y - box.top - 20}px`,
            "0 0",
          ],
          rotate: [`${(fresh % 3) * 8 - 8}deg`, "0deg"],
        },
        { delay }
      )
    })
  }, [list, droppedRef, order])

  // Messages can make a row taller in the meantime
  React.useEffect(() => {
    const element = list.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      if (!last.current || element.getAnimations().length) return
      last.current.height = element.offsetHeight
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [list])
}

export {
  FileUpload,
  type FileUploadProps,
  type FileUploadStatus,
  type RejectReason,
  type UploadFile,
}
