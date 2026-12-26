/* How long something takes, in whole minutes, as people write it: "1 h 30 min", "1:30", "90". DurationField uses this. */

export type DurationUnit = "day" | "hour" | "minute"

export const minutesIn: Record<DurationUnit, number> = {
  day: 1440,
  hour: 60,
  minute: 1,
}

/** Shares the minutes out among the units. The largest takes what is left over. */
export function splitDuration(minutes: number, units: readonly DurationUnit[]) {
  let left = Math.max(0, Math.round(minutes))
  return units.map((unit) => {
    const many = Math.floor(left / minutesIn[unit])
    left -= many * minutesIn[unit]
    return many
  })
}

/** "1 hr, 30 min" in the language of the page. Units with nothing in them are left out. */
export function durationText(
  minutes: number,
  locale: string,
  {
    units = ["hour", "minute"],
    display = "short",
  }: { units?: readonly DurationUnit[]; display?: "short" | "long" } = {}
) {
  const parts = splitDuration(minutes, units)
  const said = parts.flatMap((many, index) =>
    many
      ? new Intl.NumberFormat(locale, {
          style: "unit",
          unit: units[index],
          unitDisplay: display,
        }).format(many)
      : []
  )
  if (!said.length)
    return new Intl.NumberFormat(locale, {
      style: "unit",
      unit: units[units.length - 1],
      unitDisplay: display,
    }).format(0)
  return new Intl.ListFormat(locale, {
    type: "unit",
    style: display === "long" ? "long" : "narrow",
  }).format(said)
}

/** What a unit is called beside a number, without the number. */
export function unitName(
  unit: DurationUnit,
  many: number,
  locale: string,
  display: "short" | "long" = "short"
) {
  const parts = new Intl.NumberFormat(locale, {
    style: "unit",
    unit,
    unitDisplay: display,
  }).formatToParts(many)
  return parts.find(({ type }) => type === "unit")?.value ?? unit
}

/** Reads "1:30", "1h 30", "1.5 h", "90 min" and "2 days". Null when there is no duration in it. */
export function readDuration(text: string): number | null {
  const clean = text.trim().toLowerCase()
  const clock = /^(\d+):([0-5]?\d)$/.exec(clean)
  if (clock) return Number(clock[1]) * 60 + Number(clock[2])
  const parts = [...clean.matchAll(/(\d+(?:[.,]\d+)?)\s*(\p{L}*)/gu)]
  if (!parts.length) return null
  let sum = 0
  let size = 0
  for (const [, digits, word] of parts) {
    const many = Number(digits.replace(",", "."))
    // A bare number after hours is minutes, as in "1h30"
    const unit = /^d|^t|^g|^j/.test(word)
      ? 1440
      : /^h|^s/.test(word)
        ? 60
        : word || size !== 1440
          ? 1
          : 60
    sum += many * unit
    size = unit
  }
  return Math.round(sum)
}
