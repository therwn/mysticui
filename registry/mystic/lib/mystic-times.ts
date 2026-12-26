/*
 * Times of day are text, such as "14:30", the way a form sends them. In between they are counted in minutes
 * since midnight. They belong to no day and no time zone.
 */

import { plain } from "@/lib/mystic-words"

const DAY = 1440

/** 870 for "14:30" and for "14:30:00". Null for everything else. */
export function minutesOf(time: string | null | undefined) {
  const [, hour, minute] =
    /^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(time ?? "") ?? []
  if (hour === undefined || +hour > 23 || +minute > 59) return null
  return +hour * 60 + +minute
}

/** "14:30" for 870. Beyond midnight it goes on with the next day. */
export function timeOf(minutes: number) {
  const at = ((minutes % DAY) + DAY) % DAY
  const two = (part: number) => String(part).padStart(2, "0")
  return `${two(Math.floor(at / 60))}:${two(at % 60)}`
}

const styles = new Map<string, Intl.DateTimeFormat>()

function styleOf(locale: string, twelve?: boolean) {
  const key = `${locale} ${twelve}`
  let style = styles.get(key)
  if (!style) {
    style = new Intl.DateTimeFormat(locale, {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
      ...(twelve === undefined
        ? null
        : { hourCycle: twelve ? "h12" : ("h23" as const) }),
    })
    styles.set(key, style)
  }
  return style
}

/** Whether the day is counted twice up to twelve in this language. */
export const countsToTwelve = (locale: string) =>
  Boolean(styleOf(locale).resolvedOptions().hour12)

/** As it is written there: "14:30", "2:30 PM", "14.30". */
export const wordsOfTime = (
  minutes: number,
  locale: string,
  twelve?: boolean
) => styleOf(locale, twelve).format(minutes * 6e4)

/**
 * Reads a time the way people write it: "14:30", "14.30", "1430", "9", "2:30 pm", "2p". Where hours are counted
 * to twelve and nothing says which half is meant, 7 to 11 is the morning and the rest the afternoon.
 */
export function readTime(text: string, locale: string, twelve?: boolean) {
  const words = plain(text).trim()
  const digits: string[] = words.match(/\d+/g) ?? []
  if (!digits.length || digits.length > 3) return null
  let hour = digits[0]
  let minute = digits[1] ?? "0"
  if (digits.length === 1 && hour.length > 2) {
    if (hour.length > 4) return null
    minute = hour.slice(-2)
    hour = hour.slice(0, -2)
  }
  // "14:3" is on its way to "14:30"
  if (digits.length > 1 && minute.length === 1) minute += "0"
  let at = +hour
  if (at > 24 || +minute > 59 || minute.length > 2) return null

  const typed = words.replace(/[\d\s:.,]+/g, "")
  const halves = [6, 18].map((hour) =>
    plain(
      styleOf(locale, true)
        .formatToParts(hour * 36e5)
        .find((part) => part.type === "dayPeriod")?.value ?? ""
    ).replace(/[\s.]+/g, "")
  )
  const half = !typed
    ? -1
    : halves.findIndex((name) => name.startsWith(typed)) >= 0
      ? halves.findIndex((name) => name.startsWith(typed))
      : ["am", "pm"].findIndex((name) => name.startsWith(typed))
  if (half >= 0) {
    if (at < 1 || at > 12) return null
    at = (at % 12) + half * 12
  } else if (twelve && at >= 1 && (at < 7 || at === 12) && hour[0] !== "0") {
    at = (at % 12) + 12
  }
  // Midnight can be the end of a day too
  if (at === 24) return +minute ? null : 0
  return at * 60 + +minute
}

/**
 * What a time can become that is still being typed. "9" gives the quarters of that hour, "94" 9:40 and 9:45, and
 * "930" that one. Where hours are counted to twelve, the likelier half of the day comes first, then the other.
 */
export function timesFor(text: string, locale: string, twelve?: boolean) {
  const words = plain(text).trim()
  const digits: string[] = words.match(/\d+/g) ?? []
  if (!digits.length || digits.length > 2) return []
  const half = words.replace(/[\d\s:.,]+/g, "")

  // "123" is 1:23, and on its way to 12:30 as well
  const ways: [hour: string, minute: string][] = []
  if (digits.length > 1) ways.push([digits[0], digits[1]])
  else {
    const [all] = digits
    if (all.length < 3 && +all <= 24) ways.push([all, ""])
    if (all.length === 2 && +all > 24) ways.push([all[0], all[1]])
    if (all.length === 3) {
      ways.push([all[0], all.slice(1)], [all.slice(0, 2), all[2]])
    }
    if (all.length === 4) ways.push([all.slice(0, 2), all.slice(2)])
  }

  const found = new Set<number>()
  for (const [hour, minute] of ways) {
    const minutes = !minute
      ? ["00", "15", "30", "45"]
      : minute.length === 1
        ? [`${minute}0`, `${minute}5`]
        : [minute]
    const likely = minutes
      .map((minute) => readTime(`${hour}:${minute}${half}`, locale, twelve))
      .filter((time) => time !== null)
    likely.forEach((time) => found.add(time))
    if (twelve && !half && +hour > 0 && +hour < 13 && hour[0] !== "0")
      likely.forEach((time) => found.add((time + DAY / 2) % DAY))
  }
  return [...found]
}

/** From the first time to the last one. A last one before the first is on the next day. */
export function isBetween(
  minutes: number,
  first: number | null,
  last: number | null
) {
  const from = first ?? 0
  const to = last ?? DAY - 1
  return from <= to
    ? minutes >= from && minutes <= to
    : minutes >= from || minutes <= to
}

/** Every time in between that lies on the step. Beyond midnight it counts on: 1470 is 0:30 of the next day. */
export function timesBetween(
  first: number | null,
  last: number | null,
  step: number
) {
  const from = first ?? 0
  let to = last ?? DAY - 1
  if (to < from) to += DAY
  const times: number[] = []
  for (let at = Math.ceil(from / step) * step; at <= to; at += step)
    times.push(at)
  return times
}
