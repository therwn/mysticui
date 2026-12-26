"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/mystic-language"
import { RollingNumber } from "@/components/mystic/rolling-number"

type RelativeTimeProps = Omit<
  React.ComponentProps<"time">,
  "children" | "dateTime" | "title"
> & {
  /** When it was or will be: `"2026-12-24T18:30:00Z"`, milliseconds, or a Date. */
  at: string | number | Date
  /** From this many days on, it says the date. Infinity never does. */
  dateAfter?: number
  /** "2 minutes ago", "2 min. ago" or "2m ago", as the language has it. */
  length?: "long" | "short" | "narrow"
  /** The language of the words. Without it, the one of the page. */
  locale?: string
}

const MINUTE = 6e4
const HOUR = 36e5
const DAY = 864e5

/** How long ago something was, or how long until it is. It goes on by itself, exactly when its words change. */
function RelativeTime({
  at,
  dateAfter = 7,
  length = "long",
  locale,
  className,
  ...props
}: RelativeTimeProps) {
  const language = useLanguage(locale)
  const time = new Date(at).getTime()
  const known = Number.isFinite(time)

  const listen = React.useCallback(
    (changed: () => void) => {
      let timer = 0
      const wait = () => {
        timer = window.setTimeout(() => {
          changed()
          wait()
        }, untilNext(time))
      }
      if (Number.isFinite(time)) wait()
      // A tab that was asleep, or a computer that was closed, has missed some
      document.addEventListener("visibilitychange", changed)
      return () => {
        clearTimeout(timer)
        document.removeEventListener("visibilitychange", changed)
      }
    },
    [time]
  )
  const text = React.useSyncExternalStore(
    listen,
    () => (known ? wordsOf(time, language, length, dateAfter) : ""),
    // A server knows neither the clock nor the time zone of who reads it
    () => (known ? dateOf(time, language, "UTC") : "")
  )
  const exact = React.useSyncExternalStore(
    listen,
    () => (known ? exactOf(time, language) : undefined),
    () => undefined
  )

  return (
    <time
      data-slot="relative-time"
      dateTime={known ? new Date(time).toISOString() : undefined}
      title={exact}
      className={cn("relative whitespace-nowrap tabular-nums", className)}
      {...props}
    >
      {/* Digit by digit it would be read as single numbers */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex">
        <RollingNumber value={Number(text.match(/\d+/)?.[0] ?? 0)}>
          {text}
        </RollingNumber>
      </span>
    </time>
  )
}

/** Midnights between a moment and now, because "yesterday" is about the day and not about 24 hours. */
const daysBetween = (time: number, now: number) => {
  const [from, to] = [new Date(time), new Date(now)]
  return Math.round(
    (Date.UTC(from.getFullYear(), from.getMonth(), from.getDate()) -
      Date.UTC(to.getFullYear(), to.getMonth(), to.getDate())) /
      DAY
  )
}

function wordsOf(
  time: number,
  language: string,
  style: "long" | "short" | "narrow",
  dateAfter: number
) {
  const now = Date.now()
  const apart = time - now
  const far = Math.abs(apart)
  const write = (value: number, unit: Intl.RelativeTimeFormatUnit) =>
    new Intl.RelativeTimeFormat(language, { numeric: "auto", style }).format(
      value,
      unit
    )
  if (far < MINUTE) return write(0, "second")
  if (far < HOUR) return write(Math.trunc(apart / MINUTE), "minute")
  if (far < DAY) return write(Math.trunc(apart / HOUR), "hour")
  const days = daysBetween(time, now)
  if (Math.abs(days) >= dateAfter) return dateOf(time, language)
  if (Math.abs(days) < 14) return write(days, "day")
  if (Math.abs(days) < 60) return write(Math.trunc(days / 7), "week")
  if (Math.abs(days) < 365) return write(Math.trunc(days / 30.44), "month")
  return write(Math.trunc(days / 365.25), "year")
}

/** Milliseconds until its words can be other ones. */
function untilNext(time: number) {
  const apart = time - Date.now()
  const far = Math.abs(apart)
  const step = far < HOUR ? MINUTE : far < DAY ? HOUR : 0
  if (!step) {
    const midnight = new Date()
    midnight.setHours(24, 0, 1, 0)
    return midnight.getTime() - Date.now()
  }
  const into = far % step
  // What has been gets older until the next full one. What will be comes closer to the last one
  return (apart < 0 ? step - into : into) + 20
}

/** The year is only said when it is another one. */
function dateOf(time: number, language: string, timeZone?: string) {
  const date = new Date(time)
  const sameYear = !timeZone && date.getFullYear() === new Date().getFullYear()
  return new Intl.DateTimeFormat(language, {
    day: "numeric",
    month: "short",
    year: sameYear ? undefined : "numeric",
    timeZone,
  }).format(date)
}

const exactOf = (time: number, language: string) =>
  new Intl.DateTimeFormat(language, {
    dateStyle: "full",
    timeStyle: "short",
  }).format(time)

export { RelativeTime, type RelativeTimeProps }
