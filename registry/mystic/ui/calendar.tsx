"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  addMonths,
  dayFrom,
  dayOf,
  firstOfWeek,
  isoOf,
  partsOf,
  todayHere,
  weekOf,
  weekStartOf,
} from "@/lib/mystic-dates"
import { useLanguage } from "@/lib/mystic-language"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"
import { Button } from "@/components/mystic/button"
import { ChevronDownIcon, ChevronUpIcon } from "@/components/mystic/icons"

/** Both days belong to it. */
type DateRange = [from: string, to: string]

type Picked<Range extends boolean> = Range extends true ? DateRange : string

type CalendarOptions = {
  /** The first and the last day that can be chosen, such as "2026-12-24". */
  min?: string
  max?: string
  /** Days in between that cannot be chosen. A range never goes over one of them. */
  isDisabled?: (date: string) => boolean
  /** The language of the names, and what a week begins with. Without it, the one of the page. */
  locale?: string
  /** 0 is Sunday. Only needed to differ from what is usual in the language. */
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  previousLabel?: string
  nextLabel?: string
  /** Said after the name of the month, which is a button. */
  zoomLabel?: string
}

type CalendarProps<Range extends boolean = false> = CalendarOptions & {
  /** What the day is for, for screen readers. */
  label?: string
  /** Two days with everything between them. */
  range?: Range
  /** Days are text, such as "2026-12-24". A range is a pair of them. */
  value?: Picked<Range> | null
  defaultValue?: Picked<Range> | null
  /** A range is reported once, when both of its ends are known. */
  onValueChange?: (value: Picked<Range>) => void
  /** Any day of the month to begin with. Without it, the one of the value, or of today. */
  defaultMonth?: string
  /** Applies to the whole calendar, for example its width. */
  className?: string
}

function Calendar<Range extends boolean = false>({
  label,
  range,
  value,
  defaultValue = null,
  onValueChange,
  defaultMonth,
  className,
  ...options
}: CalendarProps<Range>) {
  const [inner, setInner] = React.useState<Picked<Range> | null>(defaultValue)
  const current = value === undefined ? inner : value

  return (
    <div
      data-slot="calendar"
      role="group"
      aria-label={label}
      className={cn(
        // The name of the month stands in line with the text of a card
        "w-full min-w-[calc(15.75rem+7*var(--mystic-step))] text-start text-mystic-ink [--calendar-inset:.25rem]",
        className
      )}
    >
      <CalendarBoard
        range={range ?? false}
        days={daysOf(current)}
        begin={dayOf(defaultMonth)}
        onPick={(days) => {
          const next = (
            range ? days.map(isoOf) : isoOf(days[0])
          ) as Picked<Range>
          setInner(next)
          onValueChange?.(next)
        }}
        {...options}
      />
    </div>
  )
}

const daysOf = (value: string | readonly string[] | null | undefined) => {
  const days = [value ?? []].flat().map(dayOf)
  return days.every((day) => day !== null) ? (days as number[]) : []
}

/** Null while the page is not in the browser yet: a server does not know which day it is there. */
const useToday = () =>
  React.useSyncExternalStore(watchDay, todayHere, () => null)

function watchDay(changed: () => void) {
  document.addEventListener("visibilitychange", changed)
  return () => document.removeEventListener("visibilitychange", changed)
}

type Level = "days" | "months" | "years"

const levels: Level[] = ["days", "months", "years"]

type Tape = {
  origin: number
  first: number
  from: number
  to: number
  way: number
}

const freshTape = (first: number, way = 0): Tape => ({
  origin: first,
  first,
  from: first,
  to: first + 5,
  way,
})

/**
 * What Calendar and DatePicker share. The weeks lie on one long tape, as they do in time: the next month
 * is further down on it, and the days that both months show stay in view while the tape moves on.
 */
function CalendarBoard({
  range,
  days,
  begin = null,
  aim,
  focusRef,
  onPick,
  min: minText,
  max: maxText,
  isDisabled,
  locale: givenLocale,
  weekStart: givenStart,
  previousLabel = "Previous",
  nextLabel = "Next",
  zoomLabel = "choose month and year",
}: CalendarOptions & {
  range: boolean
  /** What is chosen: nothing, one day, or the two ends. */
  days: number[]
  begin?: number | null
  /** A day to go to, from outside. A new object goes there again. */
  aim?: { day: number } | null
  /** Gets the day that has the keyboard. */
  focusRef?: React.RefObject<HTMLButtonElement | null>
  onPick: (days: number[]) => void
}) {
  const root = React.useRef<HTMLDivElement>(null)
  const weeksWindow = React.useRef<HTMLDivElement>(null)
  const today = useToday()
  const locale = useLanguage(givenLocale)
  const weekStart = givenStart ?? weekStartOf(locale)
  const min = dayOf(minText)
  const max = dayOf(maxText)
  const within = (day: number) =>
    Math.max(Math.min(day, max ?? day), min ?? day)

  // The day that the keyboard is on. The month that is shown is always the one it is in
  const [moved, setMoved] = React.useState<number | null>(null)
  const at = moved ?? within(days[0] ?? begin ?? today ?? 0)
  const { year, month } = partsOf(at)
  const known =
    moved !== null || days.length > 0 || begin !== null || today !== null

  const [level, setLevel] = React.useState<Level>("days")
  const [near, setNear] = React.useState<number | null>(null)
  /** The end of a range that is there already, while the other one is being looked for. */
  const [open, setOpen] = React.useState<number | null>(null)
  const follow = React.useRef(false)

  const [aimed, setAimed] = React.useState(aim)
  if (aimed !== aim) {
    setAimed(aim)
    if (aim) {
      setMoved(aim.day)
      setLevel("days")
    }
    setNear(aim?.day ?? null)
  }
  // A new value from outside brings its month along
  const [seen, setSeen] = React.useState(days[0])
  if (seen !== days[0]) {
    setSeen(days[0])
    if (days[0] !== undefined) setMoved(days[0])
  }

  const first = weekOf(dayFrom(year, month), weekStart)
  const [tape, setTape] = React.useState(() => freshTape(first))
  if (tape.first !== first) {
    const way = first - tape.first
    setTape(
      Math.abs(way) > 14
        ? // Nobody could follow a whole year of weeks
          freshTape(first, Math.sign(way))
        : {
            ...tape,
            first,
            from: Math.min(tape.from, first),
            to: Math.max(tape.to, first + 5),
          }
    )
  }
  useMelt(weeksWindow, first)
  // The weeks that have left the window can go once the tape stands still
  React.useEffect(() => {
    if (tape.from === tape.first && tape.to === tape.first + 5) return
    const timer = setTimeout(
      () => setTape((now) => ({ ...now, from: now.first, to: now.first + 5 })),
      700
    )
    return () => clearTimeout(timer)
  }, [tape])

  const blocked = (day: number) =>
    (min !== null && day < min) ||
    (max !== null && day > max) ||
    (isDisabled?.(isoOf(day)) ?? false)
  // A range cannot go over a day that is taken
  const [low, high] = React.useMemo(() => {
    if (open === null || !isDisabled) return [-Infinity, Infinity]
    const edge = (step: number) => {
      for (let count = 1; count < 800; count++) {
        const day = open + step * count
        if (isDisabled(isoOf(day))) return day - step
      }
      return step * Infinity
    }
    return [edge(-1), edge(1)]
  }, [open, isDisabled])
  const off = (day: number) => blocked(day) || day < low || day > high

  function go(day: number, keyboard = false) {
    follow.current = keyboard
    setMoved(within(day))
    setNear(keyboard ? within(day) : null)
  }

  function pick(day: number) {
    if (off(day)) return
    setMoved(day)
    if (!range) {
      setSeen(day)
      return onPick([day])
    }
    if (open === null) return setOpen(day)
    setOpen(null)
    const next = [Math.min(open, day), Math.max(open, day)]
    setSeen(next[0])
    // The month stays where the last click was, not where the range begins
    onPick(next)
  }

  React.useLayoutEffect(() => {
    if (!follow.current) return
    follow.current = false
    root.current
      ?.querySelector<HTMLElement>(`[data-level=${level}] [tabindex="0"]`)
      ?.focus({ preventScroll: true })
  }, [at, level])

  const words = React.useMemo(() => {
    const make = (parts: Intl.DateTimeFormatOptions) => {
      const format = new Intl.DateTimeFormat(locale, {
        ...parts,
        calendar: "gregory",
        timeZone: "UTC",
      })
      return (day: number) => format.format(day * 864e5)
    }
    const digits = new Intl.NumberFormat(locale, { useGrouping: false })
    return {
      full: make({
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      title: make({ month: "long", year: "numeric" }),
      month: make({ month: "long" }),
      short: make({ month: "short" }),
      year: make({ year: "numeric" }),
      weekday: make({ weekday: "short" }),
      weekdayFull: make({ weekday: "long" }),
      number: (value: number) => digits.format(value),
    }
  }, [locale])

  const years = Math.floor(year / 12) * 12
  const title = {
    days: words.title(at),
    months: words.year(at),
    years: `${words.year(dayFrom(years, 0))} – ${words.year(dayFrom(years + 11, 0))}`,
  }[level]
  const stride = { days: 1, months: 12, years: 144 }[level]
  // Whether there is anything to choose one page further
  const page = Math.floor((year * 12 + month) / stride)
  const pageOf = (day: number) => {
    const parts = partsOf(day)
    return Math.floor((parts.year * 12 + parts.month) / stride)
  }
  const isFirst = min !== null && page <= pageOf(min)
  const isLast = max !== null && page >= pageOf(max)

  useZoom(root, level, { months: month, years: year - years })
  function zoomTo(next: Level, keyboard: boolean) {
    follow.current = keyboard
    setNear(null)
    setLevel(next)
  }

  // The two ends, and while the second one is looked for, the day under the pointer
  const ends =
    open !== null
      ? [open, near !== null && !off(near) ? near : open]
      : range
        ? days
        : []
  const [from, to] = [Math.min(...ends), Math.max(...ends)]
  const marks = open !== null ? [open] : days
  const shown = (day: number) => {
    const week = weekOf(day, weekStart)
    return week >= tape.from && week <= tape.to
  }
  const place = (day: number | null | undefined) =>
    day === null || day === undefined || !shown(day)
      ? null
      : {
          row: weekOf(day, weekStart) - tape.origin,
          column: day - firstOfWeek(weekOf(day, weekStart), weekStart),
        }

  const keys: Record<string, (day: number, shift: boolean) => number> = {
    ArrowLeft: (day) => day - wayOf(root.current),
    ArrowRight: (day) => day + wayOf(root.current),
    ArrowUp: (day) => day - 7,
    ArrowDown: (day) => day + 7,
    Home: (day) => firstOfWeek(weekOf(day, weekStart), weekStart),
    End: (day) => firstOfWeek(weekOf(day, weekStart), weekStart) + 6,
    PageUp: (day, shift) => addMonths(day, shift ? -12 : -1),
    PageDown: (day, shift) => addMonths(day, shift ? 12 : 1),
  }

  const weeks = Array.from(
    { length: tape.to - tape.from + 1 },
    (_, index) => tape.from + index
  )

  return (
    <div
      ref={root}
      data-slot="calendar-board"
      className="text-sm/5 select-none [--day:calc(2.25rem+var(--mystic-step))] pointer-coarse:[--day:2.75rem]"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return
        // Gives up the range or the way back first, and closes what it lies in only after that
        if (open !== null) setOpen(null)
        else if (level !== "days") zoomTo("days", true)
        else return
        event.stopPropagation()
      }}
    >
      <div className="flex items-center gap-1 pb-1">
        <Title
          at={
            level === "days"
              ? year * 12 + month
              : level === "months"
                ? year
                : years
          }
          level={levels.indexOf(level)}
          label={level === "years" ? undefined : zoomLabel}
          disabled={level === "years"}
          onClick={(event) =>
            zoomTo(levels[levels.indexOf(level) + 1], event.detail === 0)
          }
        >
          {known ? title : ""}
        </Title>
        {[-1, 1].map((step) => (
          <Button
            key={step}
            size="sm"
            variant="ghost"
            aria-label={step < 0 ? previousLabel : nextLabel}
            disabled={step < 0 ? isFirst : isLast}
            focusableWhenDisabled
            onClick={() => go(addMonths(at, step * stride))}
            icon={
              /* The tape runs up and down, and so do the arrows */
              step < 0 ? <ChevronUpIcon /> : <ChevronDownIcon />
            }
          />
        ))}
      </div>

      <div
        data-slot="calendar-window"
        className="relative h-[calc(1.75rem+var(--day)*6)] overflow-clip data-melting:mystic-melt"
      >
        <div
          data-level="days"
          role="grid"
          aria-label={words.title(at)}
          aria-multiselectable={range || undefined}
          inert={level !== "days"}
          className={cn("absolute inset-0", level !== "days" && "invisible")}
        >
          <div
            role="row"
            className="grid h-7 grid-cols-7 items-center text-center text-xs/4 text-mystic-mute"
          >
            {Array.from({ length: 7 }, (_, index) => {
              const day = firstOfWeek(0, weekStart) + index
              return (
                <span
                  key={index}
                  role="columnheader"
                  aria-label={words.weekdayFull(day)}
                >
                  {words.weekday(day)}
                </span>
              )
            })}
          </div>
          <div
            ref={weeksWindow}
            role="presentation"
            className="relative h-[calc(var(--day)*6)] overflow-clip data-melting:mystic-melt"
            onPointerLeave={() => setNear(null)}
          >
            <div
              key={tape.origin}
              role="presentation"
              className={cn(
                "relative transition-[translate,opacity] duration-(--mystic-duration) ease-mystic will-change-[translate] motion-reduce:transition-none starting:opacity-0",
                tape.way > 0 && "starting:translate-y-6!",
                tape.way < 0 && "starting:-translate-y-6!",
                !known && "invisible"
              )}
              style={{
                translate: `0 calc(var(--day) * ${tape.origin - tape.first})`,
              }}
            >
              {weeks.map((week) => {
                const start = firstOfWeek(week, weekStart)
                return (
                  <Band
                    key={week}
                    row={week - tape.origin}
                    from={from - start}
                    to={to - start}
                    soft={open !== null}
                  />
                )
              })}
              <Spot
                place={near !== null && !off(near) ? place(near) : null}
                className="duration-(--mystic-duration-fast)"
              >
                <span className="mystic-highlight absolute inset-0 rounded-[inherit]" />
              </Spot>
              {[0, 1].map((end) => (
                <Spot
                  key={end}
                  place={place(
                    end && marks[1] === marks[0] ? null : marks[end]
                  )}
                  className="duration-(--mystic-duration)"
                >
                  <span
                    data-tone="primary"
                    className="mystic-inlay mystic-plate absolute inset-0 rounded-[inherit]"
                  />
                </Spot>
              ))}
              {weeks.map((week) => {
                const start = firstOfWeek(week, weekStart)
                const inView = week >= first && week <= first + 5
                return (
                  <div
                    key={week}
                    data-slot="date-week"
                    role="row"
                    inert={!inView}
                    className="absolute inset-x-0 grid h-(--day) grid-cols-7"
                    style={{ top: `calc(var(--day) * ${week - tape.origin})` }}
                  >
                    {Array.from({ length: 7 }, (_, index) => {
                      const day = start + index
                      const parts = partsOf(day)
                      const chosen = marks.includes(day)
                      const no = off(day)
                      return (
                        <span
                          key={day}
                          role="gridcell"
                          aria-selected={chosen || (day >= from && day <= to)}
                        >
                          <button
                            ref={day === at ? focusRef : undefined}
                            type="button"
                            data-day={day}
                            data-today={day === today ? "" : undefined}
                            aria-label={words.full(day)}
                            aria-current={day === today ? "date" : undefined}
                            aria-disabled={no || undefined}
                            tabIndex={day === at ? 0 : -1}
                            onClick={() => pick(day)}
                            onPointerEnter={(event) => {
                              if (event.pointerType !== "touch") setNear(day)
                            }}
                            onFocus={() => {
                              if (follow.current || open !== null) setNear(day)
                            }}
                            onKeyDown={(event) => {
                              const step = keys[event.key]
                              if (
                                !step ||
                                event.altKey ||
                                event.ctrlKey ||
                                event.metaKey
                              )
                                return
                              event.preventDefault()
                              go(step(day, event.shiftKey), true)
                            }}
                            className={cn(
                              dayClass,
                              parts.month !== month && "text-mystic-mute",
                              // Tells today apart without a second mark that would look chosen
                              day === today &&
                                "font-semibold after:absolute after:bottom-1 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-mystic-ink after:transition-colors after:duration-200",
                              chosen &&
                                "font-semibold text-mystic-canvas after:bg-current!",
                              no && "cursor-not-allowed text-mystic-mute/35"
                            )}
                          >
                            {words.number(parts.date)}
                          </button>
                        </span>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <Twelve
          level="months"
          shown={level === "months"}
          page={year}
          at={month}
          chosen={days
            .map(partsOf)
            .filter((parts) => parts.year === year)
            .map((parts) => parts.month)}
          current={
            today !== null && partsOf(today).year === year
              ? partsOf(today).month
              : null
          }
          name={(index) => words.short(dayFrom(year, index))}
          fullName={(index) => words.title(dayFrom(year, index))}
          off={(index) =>
            (min !== null && dayFrom(year, index + 1, 0) < min) ||
            (max !== null && dayFrom(year, index) > max)
          }
          onMove={(count) => go(addMonths(at, count), true)}
          onPick={(index, keyboard) => {
            const day = within(addMonths(at, index - month))
            const next = partsOf(day)
            setTape(
              freshTape(weekOf(dayFrom(next.year, next.month), weekStart))
            )
            setMoved(day)
            zoomTo("days", keyboard)
          }}
        />
        <Twelve
          level="years"
          shown={level === "years"}
          page={years}
          at={year - years}
          chosen={days
            .map((day) => partsOf(day).year - years)
            .filter((index) => index >= 0 && index < 12)}
          current={today !== null ? partsOf(today).year - years : null}
          name={(index) => words.year(dayFrom(years + index, 0))}
          off={(index) =>
            (min !== null && dayFrom(years + index + 1, 0, 0) < min) ||
            (max !== null && dayFrom(years + index, 0) > max)
          }
          onMove={(count) => go(addMonths(at, count * 12), true)}
          onPick={(index, keyboard) => {
            setMoved(within(addMonths(at, (index + years - year) * 12)))
            zoomTo("months", keyboard)
          }}
        />
      </div>
      <span aria-live="polite" className="sr-only">
        {known ? title : ""}
      </span>
    </div>
  )
}

const dayClass =
  "relative flex size-full cursor-pointer items-center justify-center rounded-(--day-corner) tabular-nums outline-0 -outline-offset-2 outline-(--mystic-ring) transition-colors duration-200 [--day-corner:calc(.875rem+var(--mystic-half))] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 pointer-coarse:[--day-corner:1.125rem]"

const wayOf = (element: HTMLElement | null) =>
  element && getComputedStyle(element).direction === "rtl" ? -1 : 1

/**
 * What lies under a day. It slides from one to the next. Where there was none in view before, it springs
 * up in its place instead of rushing in from far away.
 */
function Spot({
  place,
  className,
  children,
}: {
  place: { row: number; column: number } | null
  className: string
  children: React.ReactNode
}) {
  const [last, setLast] = React.useState(place)
  const [there, setThere] = React.useState(place !== null)
  const [turn, setTurn] = React.useState(0)
  if (there !== (place !== null)) {
    setThere(place !== null)
    if (place) setTurn(turn + 1)
  }
  if (place && (place.row !== last?.row || place.column !== last.column)) {
    setLast(place)
  }
  if (!last) return null

  return (
    <span
      key={turn}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute top-0 left-0 h-(--day) w-[calc(100%/7)] rounded-[calc(.875rem+var(--mystic-half))] transition-[translate,scale,opacity] ease-mystic [--way:1] motion-reduce:transition-none pointer-coarse:rounded-[1.125rem] rtl:right-0 rtl:left-auto rtl:[--way:-1] starting:scale-60 starting:opacity-0",
        !place && "scale-75 opacity-0",
        className
      )}
      style={{
        translate: `calc(100% * ${last.column} * var(--way)) calc(var(--day) * ${last.row})`,
      }}
    >
      {children}
    </span>
  )
}

/** The part of a range that lies in one week. It grows and shrinks at its ends, in the direction of time. */
function Band({
  row,
  from,
  to,
  soft,
}: {
  row: number
  /** Counted from the first day of the week, and so often far outside of it. */
  from: number
  to: number
  /** It is not chosen yet. */
  soft: boolean
}) {
  const start = Math.min(Math.max(from, 0), 7)
  const end = Math.min(Math.max(to + 1, 0), 7)
  const there = Number.isFinite(from) && end > start
  // A week that the range has not reached yet waits where it would come in
  const [side, setSide] = React.useState(0)
  const waits = to < 0 ? 0 : from > 6 ? 7 : side
  if (!there && Number.isFinite(from) && waits !== side) setSide(waits)

  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute h-(--day) rounded-[calc(.875rem+var(--mystic-half))] bg-(--mystic-picked) transition-[inset-inline-start,width,opacity] duration-(--mystic-duration-fast) ease-mystic motion-reduce:transition-none pointer-coarse:rounded-[1.125rem] forced-colors:border forced-colors:border-[Highlight]",
        soft && "opacity-85",
        !there && "opacity-0"
      )}
      style={{
        top: `calc(var(--day) * ${row})`,
        insetInlineStart: `calc(100% / 7 * ${there ? start : side})`,
        width: `calc(100% / 7 * ${there ? end - start : 0})`,
      }}
    />
  )
}

/** The twelve months of a year, or twelve years. */
function Twelve({
  level,
  shown,
  page,
  at,
  chosen,
  current,
  name,
  fullName,
  off,
  onMove,
  onPick,
}: {
  level: Level
  shown: boolean
  page: number
  at: number
  chosen: number[]
  current: number | null
  name: (index: number) => string
  fullName?: (index: number) => string
  off: (index: number) => boolean
  onMove: (count: number) => void
  onPick: (index: number, keyboard: boolean) => void
}) {
  const [last, setLast] = React.useState({ page, way: 0 })
  if (last.page !== page) {
    setLast({ page, way: shown ? Math.sign(page - last.page) : 0 })
  }
  const steps: Record<string, number> = {
    ArrowUp: -3,
    ArrowDown: 3,
    Home: -at,
    End: 11 - at,
    PageUp: -12,
    PageDown: 12,
  }

  return (
    <div
      data-level={level}
      role="grid"
      inert={!shown}
      className={cn("absolute inset-0", !shown && "invisible")}
    >
      <div
        key={page}
        role="presentation"
        className={cn(
          "grid h-full grid-cols-3 grid-rows-4 transition-[translate,opacity] duration-(--mystic-duration) ease-mystic motion-reduce:transition-none",
          last.way > 0 && "starting:translate-y-6 starting:opacity-0",
          last.way < 0 && "starting:-translate-y-6 starting:opacity-0"
        )}
      >
        {[0, 1, 2, 3].map((row) => (
          <div
            key={row}
            role="row"
            className="col-span-3 grid grid-cols-subgrid"
          >
            {[0, 1, 2].map((column) => {
              const index = row * 3 + column
              const on = chosen.includes(index)
              const no = off(index)
              return (
                <span
                  key={index}
                  role="gridcell"
                  aria-selected={on}
                  className="flex items-center p-0.5"
                >
                  <button
                    type="button"
                    data-tone={on ? "primary" : undefined}
                    aria-label={fullName?.(index)}
                    aria-current={index === current ? "date" : undefined}
                    aria-disabled={no || undefined}
                    tabIndex={index === at ? 0 : -1}
                    onClick={(event) => {
                      if (!no) onPick(index, event.detail === 0)
                    }}
                    onKeyDown={(event) => {
                      const side = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
                      const step = side
                        ? side * wayOf(event.currentTarget)
                        : steps[event.key]
                      if (step === undefined) return
                      event.preventDefault()
                      onMove(step)
                    }}
                    className={cn(
                      "relative flex h-(--mystic-height-button) w-full cursor-pointer items-center justify-center rounded-(--mystic-radius-button) tabular-nums outline-0 -outline-offset-2 outline-(--mystic-ring) transition-colors duration-200 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2",
                      on
                        ? "mystic-inlay mystic-plate"
                        : "hover:not-aria-disabled:bg-(--mystic-ghost-hover)",
                      index === current &&
                        "font-semibold after:absolute after:bottom-1 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-mystic-ink",
                      index === current && on && "after:bg-current",
                      no && "cursor-not-allowed text-mystic-mute/35"
                    )}
                  >
                    {name(index)}
                  </button>
                </span>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * A step back shows more: the month shrinks into its place in the year, and the year around it comes into
 * view. The other way round, the month that was chosen grows until it fills the window.
 */
function useZoom(
  root: React.RefObject<HTMLDivElement | null>,
  level: Level,
  spots: { months: number; years: number }
) {
  const last = React.useRef(level)
  const spot = React.useRef(spots)
  React.useLayoutEffect(() => {
    spot.current = spots
  })
  const moving = React.useRef<Animation[]>([])

  React.useLayoutEffect(() => {
    const was = last.current
    last.current = level
    if (was === level || prefersReducedMotion()) return
    const layer = (name: Level) =>
      root.current?.querySelector<HTMLElement>(`[data-level=${name}]`)
    const [leaving, coming] = [layer(was), layer(level)]
    if (!leaving || !coming) return
    moving.current.forEach((animation) => animation.cancel())

    const out = levels.indexOf(level) > levels.indexOf(was)
    const outer = out ? level : was
    const index = spot.current[outer as "months" | "years"]
    // The one point that stays where it is while the whole window turns into this one cell
    const origin = `${(index % 3) * 50}% ${(Math.floor(index / 3) * 100) / 3}%`
    leaving.style.transformOrigin = coming.style.transformOrigin = origin
    moving.current = [
      springTo(coming, { scale: [out ? 1.9 : 0.36, 1] }),
      coming.animate(
        { opacity: [0, 1] },
        {
          duration: 240,
          delay: out ? 60 : 30,
          easing: "ease-out",
          fill: "backwards",
        }
      ),
      springTo(leaving, {
        scale: [1, out ? 0.36 : 1.9],
        visibility: ["visible", "visible"],
      }),
      leaving.animate(
        { opacity: [1, 0] },
        { duration: 170, easing: "ease-out", fill: "forwards" }
      ),
    ]
    const [, , , fade] = moving.current
    moving.current[2].onfinish = () => fade.cancel()
    melt(root.current?.querySelector("[data-slot=calendar-window]"))
  }, [root, level])
}

const melting = new WeakMap<Element, Animation>()

/** The mask is only there while something moves: a calendar at rest that opens with it makes Chrome drop frames. */
function soften(element: Element, motion: Animation) {
  melting.set(element, motion)
  element.setAttribute("data-melting", "")
  motion.finished
    .catch(() => {})
    .then(() => {
      if (melting.get(element) === motion)
        element.removeAttribute("data-melting")
    })
}

/** While something passes the edges of a window, they are soft. */
function melt(element: Element | null | undefined) {
  if (!element || prefersReducedMotion()) return
  const now =
    getComputedStyle(element).getPropertyValue("--mystic-melt") || "0px"
  const motion = element.animate(
    {
      "--mystic-melt": [now, "24px", "24px", "0px"],
      offset: [0, 0.12, 0.5, 1],
    },
    { duration: 560, easing: "linear" }
  )
  soften(element, motion)
}

function useMelt(ref: React.RefObject<HTMLElement | null>, moves: unknown) {
  const last = React.useRef(moves)
  React.useLayoutEffect(() => {
    if (last.current === moves) return
    last.current = moves
    melt(ref.current)
  }, [ref, moves])
}

/** The name of what is shown. The next one comes from the side where it lies in time. */
function Title({
  at,
  level,
  label,
  disabled,
  onClick,
  children,
}: {
  at: number
  level: number
  label?: string
  disabled: boolean
  onClick: React.MouseEventHandler<HTMLButtonElement>
  children: string
}) {
  const text = React.useRef<HTMLSpanElement>(null)
  const old = React.useRef<HTMLSpanElement>(null)
  const arrow = React.useRef<SVGSVGElement>(null)
  const last = React.useRef({ at, level, words: children, width: 0 })

  React.useLayoutEffect(() => {
    const was = last.current
    const width = text.current?.offsetWidth ?? 0
    last.current = { at, level, words: children, width }
    if (!text.current || !old.current || !was.words || was.words === children)
      return
    const parts = [text.current, old.current, arrow.current!]
    parts.forEach((part) =>
      part.getAnimations().forEach((animation) => {
        if (!(animation instanceof CSSTransition)) animation.cancel()
      })
    )
    if (prefersReducedMotion()) return
    const way = (was.level === level ? at < was.at : level < was.level) ? -1 : 1
    old.current.textContent = was.words
    const roll = springTo(text.current, {
      translate: [`0 ${way * 110}%`, "0 0"],
    })
    if (text.current.parentElement) soften(text.current.parentElement, roll)
    springTo(old.current, {
      translate: ["0 0", `0 ${way * -110}%`],
      visibility: ["visible", "visible"],
    })
    const shift =
      (was.width - width) * wayOf(arrow.current as unknown as HTMLElement)
    springTo(arrow.current!, { translate: [`${shift}px 0`, "0 0"] })
  }, [at, level, children])

  return (
    <span className="flex min-w-0 flex-1 ps-(--calendar-inset,0px)">
      <button
        type="button"
        aria-disabled={disabled || undefined}
        onClick={disabled ? undefined : onClick}
        className="relative flex h-(--mystic-height-small) min-w-0 cursor-pointer items-center gap-1 rounded-(--mystic-radius-small) px-(--mystic-pad-small) font-semibold outline-0 outline-(--mystic-ring) transition-colors duration-250 [-webkit-tap-highlight-color:transparent] hover:not-aria-disabled:bg-(--mystic-ghost-hover) focus-visible:outline-2 aria-disabled:cursor-default pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:inset-y-[calc(var(--mystic-half)-.375rem)]"
      >
        <span className="relative -me-24 block overflow-clip pe-24 whitespace-nowrap data-melting:[mask-image:linear-gradient(transparent,#000_20%,#000_80%,transparent)]">
          <span ref={text} className="inline-block align-top">
            {children || "\u00a0"}
          </span>
          <span
            ref={old}
            aria-hidden="true"
            className="invisible absolute start-0 top-0"
          />
        </span>
        <svg
          ref={arrow}
          viewBox="0 0 16 16"
          aria-hidden="true"
          className={cn(
            "size-3.5 shrink-0 fill-none stroke-current stroke-[1.75] text-mystic-mute transition-opacity duration-250 [stroke-linecap:round] [stroke-linejoin:round]",
            disabled && "opacity-0"
          )}
        >
          <path d="m4.5 6.5 3.5 3.5 3.5-3.5" />
        </svg>
        {label ? <span className="sr-only">, {label}</span> : null}
      </button>
    </span>
  )
}

export {
  Calendar,
  CalendarBoard,
  daysOf,
  type CalendarOptions,
  type CalendarProps,
  type DateRange,
  type Picked as CalendarValue,
}
