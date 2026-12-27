"use client"

import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"
import { prefersReducedMotion } from "@/lib/mystic-motion"
import { FieldControl, useFormReset } from "@/components/mystic/field"
import { CloseIcon } from "@/components/mystic/icons"
import { Kbd } from "@/components/mystic/kbd"
import { SearchMark } from "@/components/mystic/marks"
import { RollingNumber } from "@/components/mystic/rolling-number"

type SearchFieldProps = Omit<
  React.ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "className" | "size" | "placeholder"
> & {
  /** What is searched, such as "Search people". It stands in the empty field, and names it. */
  label: string
  value?: string
  defaultValue?: string
  /** On every key. For a list that is here already. */
  onValueChange?: (value: string) => void
  /**
   * When the person stops typing, and at once on Enter. For what has to be asked for. Return the promise, and the
   * lens turns until it is done. `signal` is aborted as soon as something else is searched.
   */
  onSearch?: (value: string, signal: AbortSignal) => unknown
  /** How long a pause has to be, in milliseconds. */
  wait?: number
  /** Turns the lens, if you hold the state yourself. */
  loading?: boolean
  /** How many were found. Shown at the end while something is typed, and read out. */
  found?: number
  foundLabel?: (found: number) => string
  /** One key that puts the cursor here from anywhere on the page, such as "/". */
  shortcut?: string
  clearLabel?: string
  /** Applies to the whole field, for example its width. */
  className?: string
}

/** Finds while you type. As high as a button, to stand beside one above a list. */
function SearchField({
  label,
  value: ownValue,
  defaultValue = "",
  onValueChange,
  onSearch,
  wait = 250,
  loading,
  found,
  foundLabel = (found) => `${found} found`,
  shortcut,
  clearLabel = "Clear",
  className,
  disabled,
  onKeyDown,
  ref,
  ...props
}: SearchFieldProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const old = React.useRef<HTMLSpanElement>(null)
  const timer = React.useRef(0)
  const asked = React.useRef<{ value: string; stop: AbortController }>(null)

  const [inner, setInner] = React.useState(defaultValue)
  const [waiting, setWaiting] = React.useState(false)
  const value = ownValue ?? inner
  const typed = value !== ""
  const searching = loading ?? waiting
  // Emptied from outside, the words leave as they do with the button
  const before = React.useRef({ value, typed: value })
  React.useLayoutEffect(() => {
    const last = before.current
    if (!value && last.value && last.typed) leave(old.current, last.value)
    before.current = { value, typed: value }
  }, [value])
  // The number that was there last stays readable while it fades
  const [count, setCount] = React.useState(found)
  if (found !== undefined && count !== found) setCount(found)
  const counts = typed && found !== undefined

  React.useEffect(
    () => () => {
      window.clearTimeout(timer.current)
      asked.current?.stop.abort()
    },
    []
  )

  React.useEffect(() => {
    if (!shortcut || disabled) return
    const press = (event: KeyboardEvent) => {
      if (event.key !== shortcut || event.defaultPrevented) return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const at = event.target
      if (at instanceof HTMLElement && at.closest(writes)) return
      // Behind a dialog it cannot be reached
      if (input.current?.closest("[inert], [aria-hidden=true]")) return
      event.preventDefault()
      input.current?.focus()
      input.current?.select()
    }
    document.addEventListener("keydown", press)
    return () => document.removeEventListener("keydown", press)
  }, [shortcut, disabled])

  async function search(next: string) {
    window.clearTimeout(timer.current)
    if (!onSearch || asked.current?.value === next) return
    asked.current?.stop.abort()
    const stop = new AbortController()
    const mine = { value: next, stop }
    asked.current = mine
    const answer = onSearch(next, stop.signal)
    if (!(answer instanceof Promise)) return setWaiting(false)
    setWaiting(true)
    // What went wrong is up to whoever asked. Only the latest one may stop the lens
    await answer.catch(() => {})
    if (asked.current === mine) setWaiting(false)
  }

  function change(next: string, now = false) {
    before.current.typed = next
    setInner(next)
    onValueChange?.(next)
    window.clearTimeout(timer.current)
    // An empty field shows everything again, and nobody should wait for that
    if (now || next === "") search(next)
    else timer.current = window.setTimeout(() => search(next), wait)
  }

  function clear() {
    leave(old.current, value)
    change("", true)
    input.current?.focus({ preventScroll: true })
  }

  useFormReset(root, () => {
    setInner(defaultValue)
    if (ownValue === undefined) search(defaultValue)
  })

  const setRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      input.current = node
      if (typeof ref === "function") return ref(node)
      if (ref) ref.current = node
    },
    [ref]
  )

  return (
    <div
      ref={root}
      role="search"
      data-slot="search-field"
      className={cn("text-start", className)}
    >
      <FieldControl
        status="idle"
        disabled={disabled}
        className="flex h-(--mystic-height-button) items-center rounded-(--mystic-radius-button) text-sm/5"
      >
        <SearchMark
          searching={searching}
          className="pointer-events-none absolute start-(--mystic-pad-small) text-mystic-mute"
        />
        <span className="relative h-full min-w-0 flex-1">
          <InputPrimitive
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            // The label is a layer of its own, so that it can fade
            aria-label={label}
            aria-busy={searching || undefined}
            aria-keyshortcuts={shortcut}
            disabled={disabled}
            {...props}
            ref={setRef}
            value={value}
            onValueChange={(next) => change(next)}
            onKeyDown={(event) => {
              onKeyDown?.(event)
              if (event.defaultPrevented) return
              // The first Escape empties the field, the next one belongs to the dialog around it
              if (event.key === "Escape" && typed) {
                event.preventDefault()
                event.stopPropagation()
                clear()
              }
              if (event.key === "Enter" && !event.nativeEvent.isComposing)
                search(value)
            }}
            // On touch the text is 16px, or iOS zooms the page in
            className="absolute inset-0 size-full rounded-[inherit] bg-transparent ps-[calc(2.375rem+var(--mystic-half))] text-inherit caret-mystic-ink outline-none disabled:cursor-not-allowed pointer-coarse:text-base/5 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
          />
          <span
            aria-hidden="true"
            className={cn(
              words,
              "text-mystic-mute [transition:opacity_.16s_ease-out,translate_var(--mystic-duration)_var(--mystic-ease)] motion-reduce:transition-none",
              typed && "translate-x-1.5 opacity-0 rtl:-translate-x-1.5"
            )}
          >
            <span className="truncate">{label}</span>
          </span>
          <span
            ref={old}
            aria-hidden="true"
            className={cn(words, "invisible")}
          />
        </span>
        {count === undefined ? null : (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none shrink-0 ps-2 text-[0.8125rem]/5 whitespace-nowrap text-mystic-mute transition-opacity duration-200",
              !counts && "opacity-0",
              // What was found before says nothing about what is searched now
              counts && searching && "opacity-50"
            )}
          >
            <RollingNumber value={count}>{foundLabel(count)}</RollingNumber>
          </span>
        )}
        <span className="relative grid size-(--mystic-height-button) shrink-0 place-items-center">
          {shortcut ? (
            <Kbd
              aria-hidden="true"
              keys={shortcut}
              className={cn(
                "pointer-events-none absolute transition-opacity duration-200 in-focus-within:opacity-0 pointer-coarse:hidden",
                typed && "opacity-0"
              )}
            />
          ) : null}
          <button
            type="button"
            aria-label={clearLabel}
            // Escape does the same from the keyboard
            tabIndex={-1}
            inert={!typed || disabled}
            className="relative grid size-(--mystic-height-small) cursor-pointer place-items-center rounded-(--mystic-radius-small) text-mystic-mute [transition:color_.2s,opacity_.2s,scale_var(--mystic-duration)_var(--mystic-ease)] [-webkit-tap-highlight-color:transparent] inert:scale-60 inert:opacity-0 hover:text-mystic-ink motion-reduce:transition-none pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5"
            onPointerDown={(event) => event.preventDefault()}
            onClick={clear}
          >
            <CloseIcon className="size-4" />
          </button>
        </span>
      </FieldControl>
      <span role="status" className="sr-only">
        {counts && !searching ? foundLabel(found) : null}
      </span>
    </div>
  )
}

/** Where the text of the input stands. */
const words =
  "pointer-events-none absolute inset-y-0 start-[calc(2.375rem+var(--mystic-half))] end-0 flex items-center overflow-clip whitespace-pre pointer-coarse:text-base/5"

const writes =
  "input:not([type=checkbox], [type=radio], [type=button], [type=range]), textarea, select, [contenteditable=true], [role=textbox], [role=combobox]"

/** The words that were typed go off to the side they are read to, instead of being gone at once. */
function leave(place: HTMLElement | null, text: string) {
  if (!place || prefersReducedMotion()) return
  place.textContent = text
  const way = getComputedStyle(place).direction === "rtl" ? -1 : 1
  place.getAnimations().forEach((animation) => animation.cancel())
  place.animate(
    {
      visibility: ["visible", "visible"],
      opacity: [1, 0],
      transform: ["none", `translateX(${way * 14}px)`],
    },
    { duration: 200, easing: "ease-out" }
  ).onfinish = () => {
    place.textContent = ""
  }
}

export { SearchField, type SearchFieldProps }
