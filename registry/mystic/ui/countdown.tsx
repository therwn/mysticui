"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/mystic-language"
import { RollingNumber } from "@/components/mystic/rolling-number"

const seconds = { days: 86400, hours: 3600, minutes: 60, seconds: 1 } as const

type CountdownUnit = keyof typeof seconds

type CountdownProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The moment it runs to: `"2026-12-31T23:59:59Z"`, milliseconds, or a Date. */
  until: string | number | Date
  /** Which are shown, side by side. The first one takes all that is above it: without days, it says 52 hours. */
  units?: readonly CountdownUnit[]
  /** A row of boxes with names, or one line such as 02:14:09 with the size of the text around it. */
  variant?: "boxes" | "line"
  /** Called once, when it arrives at zero. Also when it is there already. */
  onEnd?: () => void
  /** The language of the names. Without it, the one of the page. */
  locale?: string
}

const all = ["days", "hours", "minutes", "seconds"] as const

/** Counts down to a moment. It looks at the clock every time, so it is right again after the computer has slept. */
function Countdown({
  until,
  units = all,
  variant = "boxes",
  onEnd,
  locale,
  className,
  ...props
}: CountdownProps) {
  const language = useLanguage(locale)
  const left = useSecondsLeft(new Date(until).getTime())
  const ended = left === 0
  const end = React.useEffectEvent(() => onEnd?.())
  React.useEffect(() => {
    if (ended) end()
  }, [ended])

  const shown = all.filter((unit) => units.includes(unit))
  const parts = shown.map((unit, index) => {
    const above = shown[index - 1]
    const rest = above ? Math.max(left, 0) % seconds[above] : Math.max(left, 0)
    const value = Math.floor(rest / seconds[unit])
    const written = new Intl.NumberFormat(language, {
      style: "unit",
      unit: unit.slice(0, -1),
      unitDisplay: "long",
    }).formatToParts(value)
    return {
      unit,
      value,
      digits: `${value}`.padStart(2, "0"),
      name: written.find(({ type }) => type === "unit")?.value ?? unit,
      whole: written.map(({ value }) => value).join(""),
    }
  })
  // Nobody wants to hear every second. It is there for who goes to it
  const words = (
    <span className="sr-only">
      {left < 0
        ? null
        : new Intl.ListFormat(language, { type: "unit" }).format(
            parts.map(({ whole }) => whole)
          )}
    </span>
  )
  const digits = (part: (typeof parts)[number]) => (
    <RollingNumber
      value={part.value}
      // Until the page knows the time, there is only the room for it
      className={cn("transition-opacity duration-200", left < 0 && "opacity-0")}
    >
      {part.digits}
    </RollingNumber>
  )

  if (variant === "line")
    return (
      <div
        role="timer"
        data-slot="countdown"
        className={cn("relative inline-flex tabular-nums", className)}
        {...props}
      >
        {words}
        <span aria-hidden="true" dir="ltr" className="inline-flex">
          {parts.map((part, index) => (
            <React.Fragment key={part.unit}>
              {index ? <span className="opacity-50">:</span> : null}
              {digits(part)}
            </React.Fragment>
          ))}
        </span>
      </div>
    )

  return (
    <div
      role="timer"
      data-slot="countdown"
      className={cn(
        "relative grid w-full max-w-sm auto-cols-fr grid-flow-col gap-2 text-center",
        className
      )}
      {...props}
    >
      {words}
      {parts.map((part) => (
        <div
          key={part.unit}
          aria-hidden="true"
          className="mystic-well min-w-0 rounded-(--mystic-radius-button) px-1 py-[calc(0.75rem+var(--mystic-half))]"
        >
          <div className="flex justify-center text-2xl/7 font-semibold tracking-tight">
            {digits(part)}
          </div>
          <div className="truncate text-xs/4 text-mystic-mute">{part.name}</div>
        </div>
      ))}
    </div>
  )
}

/** Whole seconds until a moment, and -1 as long as only the server has drawn the page. */
function useSecondsLeft(time: number) {
  const now = () => {
    const left = Math.ceil((time - Date.now()) / 1000)
    return left > 0 ? left : 0
  }
  const listen = React.useCallback(
    (changed: () => void) => {
      let timer = 0
      const wait = () => {
        const left = time - Date.now()
        if (!(left > 0)) return
        timer = window.setTimeout(
          () => {
            changed()
            wait()
          },
          (left % 1000) + 5
        )
      }
      wait()
      return () => clearTimeout(timer)
    },
    [time]
  )
  return React.useSyncExternalStore(listen, now, () => -1)
}

export { Countdown, type CountdownProps, type CountdownUnit }
