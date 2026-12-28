"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"

import { cn } from "@/lib/utils"
import {
  prefersReducedMotion,
  shake,
  springOf,
  springTo,
} from "@/lib/mystic-motion"
import {
  FieldControl,
  fieldLabel,
  FieldMessage,
  useFieldState,
  useFormReset,
  type FieldStatus,
} from "@/components/mystic/field"
import { CloseIcon } from "@/components/mystic/icons"
import { fadeSides } from "@/components/mystic/list"
import { StatusIcon } from "@/components/mystic/status-icon"

type TagFieldProps = Omit<
  React.ComponentProps<"input">,
  | "type"
  | "value"
  | "defaultValue"
  | "onChange"
  | "className"
  | "size"
  | "max"
  | "required"
> & {
  /** Rests inside the field and moves up when there is something to read below it. */
  label: React.ReactNode
  /** The tags in their order. None of them is there twice. */
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (tags: string[]) => void
  /** Says what is wrong with a word before it becomes a tag, or nothing. The word stays in the field. */
  check?: (word: string) => string | undefined
  /** At most this many. */
  max?: number
  /** What ends a word besides Enter. A comma, a semicolon and a new line, if not given. */
  separators?: RegExp
  required?: boolean
  /** What screen readers hear, for another language. */
  texts?: Partial<typeof english>
  message?: React.ReactNode
  status?: FieldStatus
  /** Applies to the whole field, for example its width. */
  className?: string
}

const english = {
  remove: (tag: string) => `Remove ${tag}`,
  added: (tag: string) => `${tag} added`,
  removed: (tag: string) => `${tag} removed`,
  twice: (tag: string) => `${tag} is there already`,
}

/** Every word that is finished becomes a tag. They stand on one line, so the field never gets higher. */
function TagField({
  label,
  value,
  defaultValue = none,
  onValueChange,
  check,
  max = Infinity,
  separators = /[,;\n\t]+/,
  required,
  texts,
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  disabled,
  readOnly,
  placeholder,
  className,
  ref,
  onKeyDown,
  onBlur,
  onPaste,
  ...props
}: TagFieldProps) {
  const known = useFieldState(name, ownStatus, ownMessage)
  const root = React.useRef<HTMLDivElement>(null)
  const row = React.useRef<HTMLDivElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  React.useImperativeHandle(ref, () => input.current!)
  const [inner, setInner] = React.useState(defaultValue)
  const [word, setWord] = React.useState("")
  const [wrong, setWrong] = React.useState<string>()
  const [said, setSaid] = React.useState("")
  const tags = value ?? inner
  const words = { ...english, ...texts }
  const status = wrong ? "error" : known.status
  const message = wrong ?? known.message
  const still = disabled || readOnly || status === "loading"

  useFormReset(root, () => {
    setInner(defaultValue)
    setWord("")
    setWrong(undefined)
  })
  useTagMotion(row, tags)

  function change(next: string[]) {
    setInner(next)
    onValueChange?.(next)
  }

  /** Makes tags of all words. Those that cannot be one stay in the field, before the word that is still typed. */
  function add(parts: string[], typed?: string) {
    const next = [...tags]
    const left: string[] = []
    let error: string | undefined
    for (const part of parts.map((part) => part.trim()).filter(Boolean)) {
      if (next.includes(part)) {
        point(row.current, part)
        setSaid(words.twice(part))
        continue
      }
      const reason = check?.(part)
      if (reason || next.length >= max) {
        left.push(part)
        error ??= reason
        continue
      }
      next.push(part)
    }
    if (next.length > tags.length) {
      setSaid(words.added(next.slice(tags.length).join(", ")))
      change(next)
    }
    setWrong(error)
    if (typed === undefined) setWord(left.join(", "))
    else setWord(left.length ? [...left, typed].join(",") : typed.trimStart())
  }

  function remove(tag: string) {
    setSaid(words.removed(tag))
    change(tags.filter((other) => other !== tag))
  }

  const buttons = () => [
    ...(row.current?.querySelectorAll<HTMLElement>("[data-slot=tag-remove]") ??
      []),
  ]

  /** The keyboard goes through the tags with the arrows, and Tab goes past them. */
  function walk(event: React.KeyboardEvent<HTMLElement>, index: number) {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const { key } = event
    if (["Backspace", "Delete", "Enter", " "].includes(key)) {
      event.preventDefault()
      const all = buttons()
      const next = all[index + 1] ?? all[index - 1] ?? input.current
      next?.focus()
      return remove(tags[index])
    }
    const step = {
      ArrowLeft: rtl ? 1 : -1,
      ArrowRight: rtl ? -1 : 1,
      Home: -tags.length,
      End: tags.length,
    }[key]
    if (!step) return
    event.preventDefault()
    const to = Math.max(index + step, 0)
    ;(buttons()[to] ?? input.current)?.focus()
  }

  return (
    <Field.Root
      ref={root}
      data-slot="tag-field"
      // Without a tag there is no input yet that has it
      data-name={name}
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <FieldControl
        data-slot="tag-field-control"
        data-filled={tags.length || word ? "" : undefined}
        status={status}
        disabled={disabled}
        className="overflow-clip"
        // The whole field takes a press, not only what is left beside the tags
        onClick={(event) => {
          if ((event.target as Element).closest("button, input")) return
          input.current?.focus()
        }}
      >
        <div
          ref={row}
          onScroll={(event) => fadeSides(event.currentTarget)}
          className="mystic-fade-sides absolute inset-0 flex items-center gap-1 overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-[inherit] ps-(--mystic-pad) pe-(--mystic-pad) pt-[calc(1.375rem+var(--mystic-half))] pb-[calc(0.375rem+var(--mystic-half))] [scrollbar-width:none] group-data-status/field:me-[calc(1.625rem+var(--mystic-half))]"
        >
          {tags.length ? (
            <ul className="contents">
              {tags.map((tag, index) => (
                <li
                  key={tag}
                  data-tag={tag}
                  className="mystic-badge flex h-5 max-w-56 shrink-0 items-center rounded-(--mystic-radius-key) ps-2 text-[0.8125rem]/5"
                >
                  <span className="truncate">{tag}</span>
                  <button
                    type="button"
                    data-slot="tag-remove"
                    data-inner=""
                    tabIndex={-1}
                    aria-label={words.remove(tag)}
                    disabled={still}
                    onClick={() => {
                      remove(tag)
                      input.current?.focus({ preventScroll: true })
                    }}
                    onKeyDown={(event) => walk(event, index)}
                    className="relative grid h-full w-5.5 shrink-0 cursor-pointer place-items-center rounded-(--mystic-radius-key) text-mystic-mute outline-0 -outline-offset-2 outline-(--mystic-ring) transition-colors duration-200 [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:outline-2 disabled:cursor-not-allowed pointer-coarse:after:absolute pointer-coarse:after:-inset-y-3 pointer-coarse:after:-inset-x-2.75"
                  >
                    <CloseIcon className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <Field.Control
            autoComplete="off"
            enterKeyHint="done"
            {...props}
            ref={input}
            type="text"
            // Without any tag yet the form has nothing to take
            required={required && tags.length === 0}
            aria-required={required || undefined}
            aria-busy={status === "loading" || undefined}
            readOnly={readOnly || tags.length >= max}
            placeholder={tags.length ? undefined : placeholder}
            value={word}
            className="h-5 min-w-20 flex-1 bg-transparent text-sm/5 caret-mystic-ink outline-none placeholder:text-mystic-mute placeholder:opacity-0 placeholder:transition-opacity placeholder:duration-200 focus:placeholder:opacity-85 disabled:cursor-not-allowed pointer-coarse:text-base/5 [font-kerning:none] [font-variant-ligatures:none]"
            onChange={(event) => {
              const { value } = event.target
              setWrong(undefined)
              const parts = value.split(separators)
              if (parts.length === 1) return setWord(value)
              // What follows the last comma is still being typed
              const last = parts.pop()!
              add(parts, last)
            }}
            onPaste={(event: React.ClipboardEvent<HTMLInputElement>) => {
              onPaste?.(event)
              const text = event.clipboardData.getData("text").trim()
              // The browser would take out the line breaks
              if (event.defaultPrevented || !text.split(separators)[1]) return
              event.preventDefault()
              add((word + text).split(separators))
            }}
            onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
              onKeyDown?.(event)
              if (event.defaultPrevented || event.nativeEvent.isComposing)
                return
              const { key, currentTarget: field } = event
              // An empty field sends the form
              if (key === "Enter" && word.trim()) {
                event.preventDefault()
                add([word])
              }
              if (!tags.length || field.selectionStart || field.selectionEnd)
                return
              const rtl = getComputedStyle(field).direction === "rtl"
              if (key === "Backspace" && !word && !still)
                remove(tags[tags.length - 1])
              if (key === (rtl ? "ArrowRight" : "ArrowLeft")) {
                event.preventDefault()
                buttons().at(-1)?.focus()
              }
            }}
            onBlur={(event: React.FocusEvent<HTMLInputElement>) => {
              onBlur?.(event)
              if (word.trim()) add([word])
            }}
          />
        </div>
        <Field.Label
          className={cn(
            fieldLabel,
            "group-data-status/field:max-w-[calc(100%-3.75rem)] group-has-[input:focus]/field:-translate-y-2 group-has-[input:focus]/field:scale-[.857] group-has-[input:focus]/field:not-group-data-[status=error]/field:text-mystic-ink group-data-filled/field:-translate-y-2 group-data-filled/field:scale-[.857]"
          )}
        >
          {label}
        </Field.Label>
        {status === "idle" ? null : (
          <StatusIcon
            status={status}
            className="pointer-events-none absolute end-(--mystic-pad) top-[calc(0.9375rem+var(--mystic-half))] text-mystic-mute"
          />
        )}
      </FieldControl>
      {name
        ? tags.map((tag) => (
            <input
              key={tag}
              type="hidden"
              name={name}
              value={tag}
              disabled={disabled}
            />
          ))
        : null}
      <span role="status" className="sr-only">
        {said}
      </span>
      <FieldMessage status={status}>{message}</FieldMessage>
    </Field.Root>
  )
}

const none: readonly string[] = []

/** The tag that is there already answers for itself. */
function point(row: HTMLElement | null, tag: string) {
  const there = [...(row?.querySelectorAll<HTMLElement>("[data-tag]") ?? [])]
  const same = there.find((other) => other.dataset.tag === tag)
  if (!same) return
  const still = prefersReducedMotion()
  same.scrollIntoView({
    block: "nearest",
    inline: "nearest",
    behavior: still ? "auto" : "smooth",
  })
  if (!still) shake(same)
}

/** A new tag comes out of the word, one that goes leaves a gap, and the others close it on the spring. */
function useTagMotion(
  rowRef: React.RefObject<HTMLElement | null>,
  tags: readonly string[]
) {
  const seen = React.useRef<Map<string, number>>(null)

  React.useLayoutEffect(() => {
    const row = rowRef.current
    if (!row) return
    const parts = [...row.querySelectorAll<HTMLElement>("[data-tag], input")]
    const before = seen.current
    const nameOf = (part: HTMLElement) => part.dataset.tag ?? "\n"
    const now = new Map(parts.map((part) => [nameOf(part), part.offsetLeft]))
    seen.current = now
    // The end is where the next word goes
    if (before && now.size > before.size) row.scrollLeft = endOf(row)
    fadeSides(row)
    if (!before || prefersReducedMotion()) return
    const spring = springOf(row)
    for (const part of parts) {
      const was = before.get(nameOf(part))
      const left = now.get(nameOf(part))!
      if (was === undefined)
        springTo(part, { scale: [0.7, 1], opacity: [0, 1] }, undefined, spring)
      else if (Math.abs(was - left) > 1)
        springTo(
          part,
          { translate: [`${was - left}px 0`, "0 0"] },
          undefined,
          spring
        )
    }
  }, [rowRef, tags])

  React.useEffect(() => {
    const row = rowRef.current
    if (!row) return
    const observer = new ResizeObserver(() => fadeSides(row))
    observer.observe(row)
    return () => observer.disconnect()
  }, [rowRef])
}

const endOf = (row: HTMLElement) =>
  (row.scrollWidth - row.clientWidth) *
  (getComputedStyle(row).direction === "rtl" ? -1 : 1)

export { TagField, type TagFieldProps }
