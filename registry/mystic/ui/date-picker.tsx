"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { Field } from "@base-ui/react/field"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

import { cn } from "@/lib/utils"
import { dayOf, isoOf, readDay, todayHere } from "@/lib/mystic-dates"
import { useLanguage } from "@/lib/mystic-language"
import { prefersReducedMotion, shake } from "@/lib/mystic-motion"
import { scopeOf, type Scope } from "@/lib/mystic-scope"
import {
  CalendarBoard,
  daysOf,
  type CalendarOptions,
  type CalendarValue,
  type DateRange,
} from "@/components/mystic/calendar"
import {
  FieldControl,
  fieldLabel,
  FieldMessage,
  useFieldState,
  useFormReset,
  type FieldStatus,
} from "@/components/mystic/field"
import {
  stayInside,
  useFieldSheet,
  type Picked,
} from "@/components/mystic/field-sheet"
import { CalendarIcon, CloseIcon } from "@/components/mystic/icons"
import { ScrollBar } from "@/components/mystic/list"
import { StatusIcon } from "@/components/mystic/status-icon"

type DatePickerStatus = FieldStatus

type DatePickerProps<Range extends boolean = false> = CalendarOptions & {
  /** Rests inside the field and moves up when there is something to read below it. */
  label: React.ReactNode
  /** Two days with everything between them. */
  range?: Range
  /** Days are text, such as "2026-12-24". A range is a pair of them. Null while nothing is chosen. */
  value?: CalendarValue<Range> | null
  defaultValue?: CalendarValue<Range> | null
  onValueChange?: (value: CalendarValue<Range> | null) => void
  /** How the day reads in the closed field. */
  format?: Intl.DateTimeFormatOptions
  /** Shown while it is open and empty. Without one, it is an example of how a day is written. */
  placeholder?: string
  /** Adds a button that empties the field again, with this name. */
  clearLabel?: string
  /** One line under the field: help, or what the status means. Makes its own room. */
  message?: React.ReactNode
  status?: DatePickerStatus
  /** A form gets "2026-12-24", and for a range two values under the same name. */
  name?: string
  required?: boolean
  disabled?: boolean
  id?: string
  ref?: React.Ref<HTMLButtonElement>
  onBlur?: React.FocusEventHandler<HTMLElement>
  /** Applies to the whole field, for example its width. */
  className?: string
}

function DatePicker<Range extends boolean = false>({
  label,
  range,
  value,
  defaultValue = null,
  onValueChange,
  format,
  placeholder,
  clearLabel,
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  required,
  disabled,
  id,
  ref,
  onBlur,
  className,
  locale: givenLocale,
  ...options
}: DatePickerProps<Range>) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const root = React.useRef<HTMLDivElement>(null)
  const popup = React.useRef<HTMLDivElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const search = React.useRef<HTMLInputElement>(null)
  const day = React.useRef<HTMLButtonElement>(null)
  const actions = React.useRef<PopoverPrimitive.Root.Actions>(null)
  const picked = React.useRef<Picked | null>(null)
  const ids = React.useId()

  const locale = useLanguage(givenLocale)
  const [open, setOpen] = React.useState(false)
  const [scope, setScope] = React.useState<Scope>({})
  const [query, setQuery] = React.useState("")
  const [aim, setAim] = React.useState<{ day: number } | null>(null)
  const [inner, setInner] = React.useState(defaultValue)
  useFormReset(root, () => setInner(defaultValue))

  const current = value === undefined ? inner : value
  const days = daysOf(current)
  const chosen = days.length > 0
  const raised = open || chosen
  const text = chosen ? readable(days, locale, range ?? false, format) : ""
  const clearable =
    clearLabel && chosen && !disabled && status !== "loading" && !open

  function change(next: CalendarValue<Range> | null) {
    setInner(next)
    onValueChange?.(next)
  }

  function choose(next: number[]) {
    if (status === "loading") return
    const button = popup.current?.querySelector(`[data-day="${next[0]}"]`)
    // The number of the day travels to the field and turns into the whole date there
    picked.current =
      !range && button
        ? { value: isoOf(next[0]), text: button, from: wordsOf(button) }
        : null
    change((range ? next.map(isoOf) : isoOf(next[0])) as CalendarValue<Range>)
    actions.current?.close()
  }

  /** What has been typed, as far as it can be read. */
  function read(words: string) {
    const [min, max] = [dayOf(options.min), dayOf(options.max)]
    const how = { locale, today: todayHere(), min, max }
    const parts = range ? words.split(/\s+[-–—]\s+|\s*[–—]\s*/) : [words]
    return parts.map((part) => readDay(part, how))
  }

  const allowed = (one: number | null): one is number => {
    if (one === null) return false
    const iso = isoOf(one)
    return (
      (!options.min || iso >= options.min) &&
      (!options.max || iso <= options.max) &&
      !options.isDisabled?.(iso)
    )
  }

  function type(words: string) {
    setQuery(words)
    const last = read(words).findLast(allowed)
    if (last !== undefined) setAim({ day: last })
    else if (aim) setAim(null)
  }

  function show() {
    flushSync(() => {
      setScope(scopeOf(root.current))
      setOpen(true)
    })
  }

  /** Whatever the field has to say, whether it is closed or lies at the top of the sheet. */
  const face = (
    <>
      <span
        id={`${ids}-value`}
        data-slot="date-picker-value"
        className={cn(
          "absolute top-[calc(1.375rem+var(--mystic-half))] end-[calc(2.625rem+var(--mystic-half))] start-(--mystic-pad) truncate text-start text-sm/5 transition-colors duration-200",
          // The label has to be out of the way first
          !chosen && "transition-opacity delay-120 starting:opacity-0",
          (status !== "idle" || clearable) &&
            "end-[calc(4.25rem+var(--mystic-half))]",
          status !== "idle" &&
            clearable &&
            "end-[calc(5.875rem+var(--mystic-half))]",
          open && "text-mystic-mute",
          open && query && "invisible"
        )}
      >
        {text ||
          (open
            ? (placeholder ??
              example(locale, range ?? false, options.min, options.max))
            : null)}
      </span>
      {status === "idle" ? null : (
        <StatusIcon
          status={status}
          className="absolute top-[calc(0.9375rem+var(--mystic-half))] end-[calc(2.625rem+var(--mystic-half))] text-mystic-mute"
        />
      )}
      <CalendarIcon className="absolute top-[calc(0.9375rem+var(--mystic-half))] end-(--mystic-pad) text-mystic-mute" />
    </>
  )
  const labelClass = cn(
    fieldLabel,
    "max-w-[calc(100%-3.75rem)]",
    status !== "idle" && "max-w-[calc(100%-5.25rem)]",
    raised && "-translate-y-2 scale-[.857]"
  )

  return (
    <Field.Root
      ref={root}
      data-slot="date-picker"
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <PopoverPrimitive.Root
        actionsRef={actions}
        // Like Select: a click beside the sheet closes it and does nothing else
        modal
        open={open}
        onOpenChange={(next, details) => {
          if (next && status === "loading") return details.cancel()
          if (next) setScope(scopeOf(root.current))
          // The sheet shrinks back into the field first, see GrowingPopup
          else if (!prefersReducedMotion()) details.preventUnmountOnClose()
          setOpen(next)
        }}
      >
        <FieldControl
          data-slot="date-picker-control"
          status={status}
          disabled={disabled}
          className={cn(
            // Below the sheet nobody sees the label move, but Chrome drops frames for it
            "data-covered:[transition:background-color_.28s_ease,box-shadow_.28s_ease] data-covered:**:transition-none",
            open && "opacity-0"
          )}
        >
          <PopoverPrimitive.Trigger
            ref={(node: HTMLElement | null) => {
              trigger.current = node as HTMLButtonElement | null
              if (typeof ref === "function") return ref(trigger.current)
              if (ref) ref.current = trigger.current
            }}
            id={id}
            role="combobox"
            aria-haspopup="dialog"
            aria-labelledby={`${ids}-label ${ids}-value`}
            aria-describedby={message ? `${ids}-message` : undefined}
            aria-invalid={status === "error" || undefined}
            aria-required={required || undefined}
            aria-busy={status === "loading" || undefined}
            disabled={disabled}
            className="absolute inset-0 size-full cursor-pointer rounded-[inherit] text-inherit outline-none disabled:cursor-not-allowed aria-busy:cursor-progress"
            onBlur={(event) => {
              // Moving into the calendar is not leaving the field
              if (!popup.current?.contains(event.relatedTarget)) onBlur?.(event)
            }}
            onKeyDown={(event) => {
              const { key, ctrlKey, metaKey, altKey } = event
              if (open || ctrlKey || metaKey) return
              if (key === "ArrowDown" || (altKey && key === "ArrowDown")) {
                event.preventDefault()
                if (status !== "loading") show()
                return
              }
              if (clearable && (key === "Delete" || key === "Backspace")) {
                event.preventDefault()
                return change(null)
              }
              if (!/^[\p{L}\d]$/u.test(key) || altKey) return
              // Typing on the closed field opens it, and the letter lands in there
              event.preventBaseUIHandler()
              if (status === "loading") return
              show()
              search.current?.focus({ preventScroll: true })
            }}
          >
            {face}
          </PopoverPrimitive.Trigger>
          {clearable ? (
            <button
              type="button"
              aria-label={clearLabel}
              data-inner=""
              className="absolute top-2 end-8.5 grid size-(--mystic-height-small) cursor-pointer place-items-center rounded-lg text-mystic-mute outline-0 outline-(--mystic-ring) transition-colors duration-200 hover:text-mystic-ink focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-y-1.5 pointer-coarse:after:-start-3 pointer-coarse:after:end-0 starting:opacity-0"
              onClick={() => {
                change(null)
                trigger.current?.focus({ preventScroll: true })
              }}
            >
              <CloseIcon className="size-4" />
            </button>
          ) : null}
          <span
            id={`${ids}-label`}
            className={cn(labelClass, disabled && "cursor-not-allowed")}
          >
            {label}
          </span>
          {/* What a form sends, and what the browser points at when something is missing */}
          {name || required
            ? (range ? [0, 1] : [0]).map((end) => (
                <input
                  key={end}
                  aria-hidden="true"
                  tabIndex={-1}
                  name={name}
                  value={days[end] === undefined ? "" : isoOf(days[end])}
                  required={required}
                  disabled={disabled}
                  onChange={() => {}}
                  onFocus={() => trigger.current?.focus()}
                  className="pointer-events-none absolute inset-x-4 bottom-0 -z-1 h-px opacity-0"
                />
              ))
            : null}
        </FieldControl>

        {/* Above a dialog too, and from the top of the page, as in Combobox */}
        <PopoverPrimitive.Portal className="absolute inset-x-0 top-0 z-50">
          <PopoverPrimitive.Positioner
            data-surface={scope.surface}
            data-density={scope.density}
            data-icons={scope.icons}
            // The sheet lies exactly over the field, whether it opens down or up
            sideOffset={({ anchor }) => -anchor.height}
            align="start"
            collisionPadding={8}
            // Two fields side by side on a phone are narrower than a calendar can be
            className={cn(
              "z-50 w-(--anchor-width) min-w-[calc(17.5rem+7*var(--mystic-step))] outline-none",
              scope.theme
            )}
          >
            <GrowingPopup
              rootRef={root}
              popupRef={popup}
              actionsRef={actions}
              pickedRef={picked}
              dayRef={day}
              open={open}
              value={
                range ? undefined : ((current as string | null) ?? undefined)
              }
              labelledBy={`${ids}-label`}
              onGone={() => {
                setQuery("")
                setAim(null)
              }}
              onKeyDown={(event) => {
                stayInside(event)
                // Numbers go to the field from anywhere in the calendar
                const { key, ctrlKey, metaKey, altKey } = event
                const field = search.current
                if (!field || event.target === field) return
                if (ctrlKey || metaKey || altKey || !/^\d$/.test(key)) return
                field.focus({ preventScroll: true })
              }}
            >
              <div
                data-slot="date-picker-sheet"
                data-from="field"
                className="mystic-sheet relative min-h-(--mystic-height-control) shrink-0 rounded-(--mystic-radius-control) group-data-[align=end]/popup:ms-auto"
              >
                {/* Cut straight, 8px before the edge, where a chosen day is clear of the round corners.
                    A calendar that fades in a rounded cut makes Chrome drop frames */}
                <div className="flex h-full min-h-(--mystic-height-control) [clip-path:inset(0_0_.5rem)] group-data-[align=end]/popup:justify-end group-data-[side=top]/popup:[clip-path:inset(.5rem_0_0)]">
                  <div className="relative h-full min-h-(--mystic-height-control) w-[100cqw] shrink-0 overflow-clip pt-(--mystic-height-control) group-data-[side=top]/popup:flex group-data-[side=top]/popup:flex-col group-data-[side=top]/popup:justify-end group-data-[side=top]/popup:pt-0 group-data-[side=top]/popup:pb-(--mystic-height-control)">
                    <div
                      data-slot="date-picker-list"
                      className="relative shrink-0 max-h-[calc(var(--available-height,100vh)-var(--mystic-height-control))] overflow-y-auto overscroll-contain px-2 pt-1 pb-2 [scrollbar-width:none] [--calendar-inset:-.25rem] group-data-[side=top]/popup:pt-2 group-data-[side=top]/popup:pb-1"
                    >
                      <div data-slot="date-picker-item">
                        <CalendarBoard
                          range={range ?? false}
                          days={days}
                          aim={aim}
                          focusRef={day}
                          locale={locale}
                          onPick={choose}
                          {...options}
                        />
                      </div>
                    </div>
                    <ScrollBar />
                  </div>
                </div>
              </div>
              <div
                data-slot="date-picker-face"
                data-status={status === "idle" ? undefined : status}
                className="group/field absolute start-0 top-0 h-(--mystic-height-control) w-full group-data-[align=end]/popup:start-auto group-data-[align=end]/popup:end-0 group-data-[side=top]/popup:top-auto group-data-[side=top]/popup:bottom-0"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    labelClass,
                    !chosen && "starting:translate-y-0 starting:scale-100"
                  )}
                >
                  {label}
                </span>
                <div aria-hidden="true" className="pointer-events-none">
                  {face}
                </div>
                <input
                  ref={search}
                  aria-labelledby={`${ids}-label`}
                  autoComplete="off"
                  spellCheck={false}
                  value={query}
                  onChange={(event) => type(event.target.value)}
                  // On touch the text is 16px, or iOS zooms the page in
                  className={cn(
                    "absolute inset-0 size-full rounded-[inherit] bg-transparent selection:bg-mystic-ink/15 pt-[calc(1.375rem+var(--mystic-half))] pe-[calc(2.625rem+var(--mystic-half))] pb-[calc(0.375rem+var(--mystic-half))] ps-(--mystic-pad) text-sm/5 text-inherit caret-mystic-ink outline-none pointer-coarse:text-base/5",
                    status !== "idle" &&
                      "pe-[calc(4.25rem+var(--mystic-half))]",
                    !open && "opacity-0"
                  )}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                      event.preventDefault()
                      day.current?.focus({ preventScroll: true })
                    }
                    if (event.key === "Escape" && query) {
                      event.stopPropagation()
                      type("")
                    }
                    if (event.key !== "Enter") return
                    event.preventDefault()
                    if (!query) return actions.current?.close()
                    const found = read(query)
                    if (
                      found.every(allowed) &&
                      found.length === (range ? 2 : 1)
                    ) {
                      choose([...found].sort((a, b) => a - b))
                    } else {
                      const words = event.currentTarget
                      if (!prefersReducedMotion()) shake(words)
                    }
                  }}
                />
                {/* The keyboard closes with Escape. This is where the pointer looks for it */}
                <span
                  aria-hidden="true"
                  className="absolute top-0 end-0 h-(--mystic-height-control) w-(--mystic-height-control) cursor-pointer"
                  onPointerDown={(event) => event.preventDefault()}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => actions.current?.close()}
                />
              </div>
            </GrowingPopup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
      <div id={`${ids}-message`}>
        <FieldMessage status={status}>{message}</FieldMessage>
      </div>
    </Field.Root>
  )
}

function GrowingPopup({
  rootRef,
  popupRef,
  actionsRef,
  pickedRef,
  dayRef,
  open,
  value,
  labelledBy,
  onGone,
  onKeyDown,
  children,
}: {
  rootRef: React.RefObject<HTMLDivElement | null>
  popupRef: React.RefObject<HTMLDivElement | null>
  actionsRef: React.RefObject<PopoverPrimitive.Root.Actions | null>
  pickedRef: React.RefObject<Picked | null>
  dayRef: React.RefObject<HTMLButtonElement | null>
  open: boolean
  value: string | undefined
  labelledBy: string
  onGone: () => void
  onKeyDown: React.KeyboardEventHandler<HTMLElement>
  children: React.ReactNode
}) {
  useFieldSheet({
    slot: "date-picker",
    rootRef,
    popupRef,
    pickedRef,
    open,
    value,
    onGone: () => actionsRef.current?.unmount(),
  })
  // Also without motion, when it leaves the page by itself
  const gone = React.useEffectEvent(onGone)
  React.useEffect(() => () => gone(), [])

  return (
    <PopoverPrimitive.Popup
      ref={popupRef}
      data-slot="date-picker-popup"
      aria-labelledby={labelledBy}
      // The letter that opened it has put the keyboard into the field already
      initialFocus={() => {
        // In a low window the page would scroll to where the sheet is before it has its height
        if (!popupRef.current?.contains(document.activeElement))
          dayRef.current?.focus({ preventScroll: true })
        return false
      }}
      finalFocus={false}
      onKeyDown={onKeyDown}
      className="group/popup pointer-events-none @container relative flex flex-col outline-none data-open:*:pointer-events-auto data-[side=top]:justify-end"
    >
      {children}
    </PopoverPrimitive.Popup>
  )
}

/** Where the words of a button are, without the room around them. */
function wordsOf(button: Element) {
  const range = document.createRange()
  range.selectNodeContents(button)
  return range.getBoundingClientRect()
}

const written = (locale: string, format: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, {
    ...format,
    calendar: "gregory",
    timeZone: "UTC",
  })

function readable(
  days: number[],
  locale: string,
  range: boolean,
  format: Intl.DateTimeFormatOptions | undefined
) {
  const style = written(
    locale,
    format ?? {
      day: "numeric",
      month: range ? "short" : "long",
      year: "numeric",
    }
  )
  const [from, to] = days.map((day) => day * 864e5)
  if (to === undefined) return style.format(from)
  // The spaces around the dash are not the same ones on a server as in a browser
  return style.formatRange(from, to).replace(/[\u2009\u202f]/g, " ")
}

/** A day that can be chosen, as people write it. The order of the numbers says more than letters could. */
function example(
  locale: string,
  range: boolean,
  min: string | undefined,
  max: string | undefined
) {
  const style = written(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
  const last = dayOf(max) ?? Infinity
  const day = Math.min(Math.max(todayHere(), dayOf(min) ?? -Infinity), last)
  const words = style.format(day * 864e5)
  return range
    ? `${words} – ${style.format(Math.min(day + 3, last) * 864e5)}`
    : words
}

export {
  DatePicker,
  type DatePickerProps,
  type DatePickerStatus,
  type DateRange,
}
