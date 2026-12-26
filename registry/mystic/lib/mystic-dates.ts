/*
 * Days as whole numbers, counted from 1970-01-01, and as text such as "2026-12-24". There are no hours
 * and no time zones in them, so a day never turns into the one before it.
 */

const LENGTH = 864e5

export const dayFrom = (year: number, month: number, date = 1) =>
  Math.floor(new Date(0).setUTCFullYear(year, month, date) / LENGTH)

export function partsOf(day: number) {
  const time = new Date(day * LENGTH)
  return {
    year: time.getUTCFullYear(),
    /** From 0, as in Date. */
    month: time.getUTCMonth(),
    date: time.getUTCDate(),
  }
}

export const isoOf = (day: number) =>
  new Date(day * LENGTH).toISOString().slice(0, 10)

/** Null for anything that is not a real day, such as "2026-02-30". */
export function dayOf(text: string | null | undefined) {
  const [, year, month, date] =
    /^(\d{4})-(\d{2})-(\d{2})/.exec(text ?? "") ?? []
  if (!year) return null
  const day = dayFrom(+year, +month - 1, +date)
  return isoOf(day) === text!.slice(0, 10) ? day : null
}

/** The day it is for whoever looks at the page. */
export function todayHere() {
  const now = new Date()
  return dayFrom(now.getFullYear(), now.getMonth(), now.getDate())
}

/** The same day some months on, or the last one of a shorter month. */
export function addMonths(day: number, count: number) {
  const { year, month, date } = partsOf(day)
  const last = dayFrom(year, month + count + 1, 0)
  return Math.min(dayFrom(year, month + count, date), last)
}

/** Weeks are counted too, so that two of them can be compared. `start` is the weekday they begin on, 0 is Sunday. */
export const weekOf = (day: number, start: number) =>
  Math.floor((day + 4 - start) / 7)

export const firstOfWeek = (week: number, start: number) =>
  week * 7 - 4 + start

const SUNDAY =
  "AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW"
const SATURDAY = "AE AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY"

/** The weekday that a week begins on in a language. */
export function weekStartOf(locale: string) {
  try {
    const place = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number }
      weekInfo?: { firstDay: number }
    }
    const known = place.getWeekInfo?.() ?? place.weekInfo
    if (known) return known.firstDay % 7
    const region = place.maximize().region ?? "001"
    return SUNDAY.includes(region) ? 0 : SATURDAY.includes(region) ? 6 : 1
  } catch {
    return 1
  }
}

const plain = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ı", "i")

/**
 * Reads a day the way people write it: "24.12.2026", "24/12", "24 dec", "2026-12-24". What comes first is
 * known from the language. Without a year, it is the next such day that is allowed.
 */
export function readDay(
  text: string,
  {
    locale,
    today,
    min,
    max,
  }: { locale: string; today: number; min: number | null; max: number | null }
) {
  const exact = dayOf(text.trim())
  if (exact !== null) return exact

  const numbers = (text.match(/\d+/g) ?? []).map(Number)
  const word = plain(/\p{L}{3,}/u.exec(text)?.[0] ?? "")
  const now = partsOf(today)
  let year: number | undefined
  let month: number | undefined
  let date: number | undefined

  if (word) {
    const name = new Intl.DateTimeFormat(locale, {
      month: "long",
      calendar: "gregory",
      timeZone: "UTC",
    })
    const found = Array.from({ length: 12 }, (_, at) => at).filter((at) =>
      plain(name.format(dayFrom(2026, at) * LENGTH)).startsWith(word)
    )
    if (found.length !== 1) return null
    month = found[0]
    ;[date, year] = numbers[0] > 31 ? [numbers[1], numbers[0]] : numbers
  } else {
    const order = new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "numeric",
      day: "numeric",
      calendar: "gregory",
    })
      .formatToParts()
      .map((part) => part.type)
      .filter((type) => ["year", "month", "day"].includes(type))
    const kinds =
      numbers[0] > 31
        ? ["year", "month", "day"]
        : numbers.length < 3
          ? order.filter((kind) => kind !== "year")
          : order
    const at = (kind: string) => numbers[kinds.indexOf(kind)]
    year = kinds.includes("year") ? at("year") : undefined
    month = at("month") === undefined ? undefined : at("month") - 1
    date = at("day")
  }
  if (date === undefined) return null
  if (month === undefined) month = now.month
  if (month < 0 || month > 11) return null

  // "95" is a year behind us, "30" one ahead
  if (year !== undefined && year < 100) {
    year += year > (now.year % 100) + 20 ? 1900 : 2000
    if (max !== null && dayFrom(year, month, date) > max) year -= 100
  }
  // Somebody who is still writing "20" does not mean the year 20
  if (year !== undefined && year < 1000) return null
  const real = (day: number) => partsOf(day).date === date
  const day = dayFrom(year ?? now.year, month, date)
  if (!real(day)) return null
  if (year === undefined && min !== null && day < min) {
    const next = dayFrom(now.year + 1, month, date)
    return real(next) ? next : null
  }
  if (year === undefined && max !== null && day > max) {
    const last = dayFrom(now.year - 1, month, date)
    return real(last) ? last : null
  }
  return day
}
